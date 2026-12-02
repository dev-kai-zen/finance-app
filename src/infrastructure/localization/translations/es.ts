import type {
  TranslationCatalog,
  TranslationCatalogShape,
} from "@/infrastructure/localization/translations/en";

export const es = {
  categories: {
    "expense": "Gasto",
    "expenses": "Gastos",
    "income": "Ingresos",
    "incomeType": "Ingreso",
    "expenseGroupCount": "%{count} grupos de gastos",
    "incomeGroupCount": "%{count} grupos de ingresos",
    "managePresets": "Administrar categorías predefinidas",
    "reorderGroups": "Reordenar grupos",
    "reorder": "Reordenar",
    "newExpense": "Nueva categoría de gastos",
    "newIncome": "Nueva categoría de ingresos",
    "newCategory": "Nueva categoría",
    "editCategory": "Editar categoría",
    "newSubcategory": "Nueva subcategoría",
    "editSubcategory": "Editar subcategoría",
    "loading": "Cargando categorías...",
    "addFirstExpense": "+ Añadir primer grupo de gastos",
    "addFirstIncome": "+ Añadir primer grupo de ingresos",
    "emptyDescription": "Crea grupos y subcategorías para organizar tus transacciones.",
    "emptyExpense": "No hay grupos de gastos",
    "emptyIncome": "No hay grupos de ingresos",
    "reorderExpense": "Reordenar grupos de gastos",
    "reorderIncome": "Reordenar grupos de ingresos",
    "reorderSubcategories": "Reordenar subcategorías de %{name}",
    "loadPresets": "Cargar categorías predefinidas",
    "deletePresets": "Eliminar categorías predefinidas",
    "loadPresetsAction": "Cargar predefinidas",
    "deletePresetsAction": "Eliminar predefinidas",
    "loadPresetsTitle": "¿Cargar categorías predefinidas?",
    "deletePresetsTitle": "¿Eliminar categorías predefinidas?",
    "loadPresetsMessage": "¿Cargar los grupos y subcategorías predefinidos? Las categorías existentes se conservarán.",
    "deletePresetsMessage": "¿Eliminar todos los grupos y subcategorías predefinidos? Tus transacciones se reasignarán de forma segura.",
    "protectedTitle": "Categoría protegida",
    "protectedMessage": "Las categorías predeterminadas del sistema no se pueden eliminar.",
    "blockedDeleteTitle": "No se puede eliminar el grupo",
    "blockedDeleteOne": "Este grupo contiene %{count} subcategoría. Elimínala antes de eliminar el grupo.",
    "blockedDeleteMany": "Este grupo contiene %{count} subcategorías. Elimínalas antes de eliminar el grupo.",
    "blockedDeleteMessage": "Elimina primero las subcategorías y vuelve a intentar eliminar el grupo.",
    "deleteGroupTitle": "¿Eliminar grupo de categorías?",
    "deleteSubcategoryTitle": "¿Eliminar subcategoría?",
    "deleteGroupMessage": "¿Quieres eliminar \"%{name}\"? Las transacciones vinculadas se reasignarán a \"Otros\".",
    "deleteSubcategoryMessage": "¿Quieres eliminar la subcategoría \"%{name}\"? Las transacciones vinculadas se asignarán al grupo principal o a \"Otros\".",
    "updateFailedTitle": "No se pudieron actualizar las categorías",
    "collapse": "Contraer %{name}",
    "expand": "Expandir %{name}",
    "oneSubcategory": "%{count} subcategoría",
    "manySubcategories": "%{count} subcategorías",
    "noSubcategories": "Sin subcategorías",
    "reorderInGroup": "Reordenar subcategorías de %{name}",
    "addToGroup": "Añadir subcategoría a %{name}",
    "editNamed": "Editar %{name}",
    "deleteNamed": "Eliminar %{name}",
    "editNamedSubcategory": "Editar subcategoría %{name}",
    "deleteNamedSubcategory": "Eliminar subcategoría %{name}",
    "dismissGroup": "Cerrar formulario del grupo",
    "closeGroup": "Cerrar grupo de categorías",
    "dismissSubcategory": "Cerrar formulario de subcategoría",
    "closeSubcategory": "Cerrar subcategoría",
    "dismissForm": "Cerrar formulario de categoría",
    "closeForm": "Cerrar categoría",
    "tourForm": "Ver guía del formulario",
    "groupType": "TIPO DE GRUPO",
    "categoryName": "NOMBRE DE CATEGORÍA",
    "subcategoryName": "NOMBRE DE SUBCATEGORÍA",
    "parentCategory": "CATEGORÍA PRINCIPAL",
    "icon": "ICONO",
    "categoryIcon": "ICONO DE CATEGORÍA",
    "themeColor": "COLOR DEL TEMA",
    "expenseGroup": "Grupo de categorías de gastos",
    "incomeGroup": "Grupo de categorías de ingresos",
    "expenseCategory": "Categoría de gastos",
    "incomeCategory": "Categoría de ingresos",
    "expensePlaceholder": "p. ej., Alimentación, Viajes",
    "incomePlaceholder": "p. ej., Sueldo, Inversiones",
    "subcategoryPlaceholder": "p. ej., Supermercado, Restaurantes",
    "namePlaceholder": "p. ej., Suscripciones, Supermercado",
    "selectedIcon": "Icono seleccionado: %{icon}. Toca para cambiarlo.",
    "chooseIcon": "Elegir icono de categoría",
    "selectIcon": "Seleccionar icono de categoría",
    "nameAccessibility": "Nombre de categoría",
    "colorHelp": "Selecciona un color de la paleta o crea uno personalizado.",
    "color": "Color %{name} (%{hex})",
    "addColor": "Añadir color personalizado",
    "selectColor": "Seleccionar color %{name}",
    "selectCustomColor": "Seleccionar color personalizado %{hex}",
    "updateCategory": "Actualizar categoría",
    "createCategory": "Crear categoría",
    "updateSubcategory": "Actualizar subcategoría",
    "createSubcategory": "Crear subcategoría",
    "saving": "Guardando...",
    "checkGroup": "Revisar detalles del grupo",
    "saveGroupFailed": "No se pudo guardar el grupo",
    "checkSubcategory": "Revisar detalles de la subcategoría",
    "saveSubcategoryFailed": "No se pudo guardar la subcategoría",
    "checkCategory": "Revisar detalles de la categoría",
    "saveCategoryFailed": "No se pudo guardar la categoría",
    "selectCategory": "Seleccionar categoría",
    "chooseParent": "Elige una categoría principal para la nueva subcategoría",
    "selectHint": "Selecciona una categoría o subcategoría",
    "backToSelection": "Volver a la selección de categoría",
    "closePicker": "Cerrar selector de categorías",
    "searchPlaceholder": "Buscar categoría o subcategoría...",
    "noResults": "No se encontraron categorías",
    "noMatching": "No hay categorías que coincidan con \"%{query}\"",
    "noAvailable": "No hay categorías disponibles",
    "selectNamed": "Categoría %{name}",
    "selectNamedSubcategory": "Subcategoría %{name}",
    "select": "Seleccionar",
    "addCategory": "Añadir categoría",
    "addSubcategory": "Añadir subcategoría",
    "errors": {
      "nameRequired": "El nombre de la categoría es obligatorio.",
      "groupNameRequired": "Introduce un nombre para el grupo.",
      "subcategoryNameRequired": "Introduce un nombre para la subcategoría.",
      "nameTooLong": "El nombre de la categoría no puede superar los 50 caracteres.",
      "parentRequired": "La categoría principal es obligatoria.",
      "invalidDetails": "Revisa los detalles de la categoría e inténtalo de nuevo.",
      "duplicateName": "Ya existe una categoría llamada \"%{name}\" en este grupo.",
      "notFound": "Esta categoría ya no existe. Actualiza e inténtalo de nuevo.",
      "systemType": "No se puede cambiar el tipo de las categorías del sistema.",
      "selfParent": "Una categoría no puede ser su propia categoría principal.",
      "parentNotFound": "La categoría principal ya no existe. Elige otro grupo.",
      "parentNotGroup": "Las subcategorías deben pertenecer a un grupo principal.",
      "parentType": "La subcategoría debe tener el mismo tipo que su grupo principal.",
      "groupHasChildren": "Elimina o mueve las subcategorías antes de convertir este grupo en subcategoría.",
      "groupTypeHasChildren": "Elimina o mueve las subcategorías antes de cambiar el tipo del grupo.",
      "systemParent": "Las categorías del sistema deben seguir siendo grupos principales.",
      "protectedDelete": "Las categorías predeterminadas del sistema no se pueden eliminar.",
      "deleteHasChildren": "Elimina primero las subcategorías y vuelve a intentar eliminar el grupo.",
      "loadFailed": "No se pudieron cargar las categorías.",
      "saveFailed": "No se pudo guardar la categoría.",
      "deleteFailed": "No se pudo eliminar la categoría.",
      "reorderFailed": "No se pudieron reordenar las categorías.",
      "loadPresetsFailed": "No se pudieron cargar las categorías predefinidas.",
      "deletePresetsFailed": "No se pudieron eliminar las categorías predefinidas."
    },
    "colors": {
      "green": "verde",
      "teal": "verde azulado",
      "blue": "azul",
      "indigo": "índigo",
      "purple": "morado",
      "pink": "rosa",
      "orange": "naranja",
      "amber": "ámbar",
      "slate": "gris pizarra"
    }
  },
  dataImport: {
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
  },
  privacy: {
    hideBalances: "Ocultar saldos",
    showBalances: "Mostrar saldos",
    stealthMode: "Modo de privacidad",
    stealthModeDescription:
      "Ocultar saldos y cifras financieras en toda la app",
  },
  common: {
    enabled: "Activado",
    disabled: "Desactivado",
    cancel: "Cancelar",
    clear: "Borrar",
    close: "Cerrar",
    delete: "Eliminar",
    goBack: "Volver",
    keep: "Conservar",
    ok: "Aceptar",
    search: "Buscar",
    skipForNow: "Omitir por ahora",
    today: "Hoy",
    unsavedChangesTitle: "Cambios sin guardar",
    unsavedChangesMessage:
      "Tienes cambios sin guardar. ¿Qué deseas hacer antes de salir?",
    saveChanges: "Guardar cambios",
    dontSave: "No guardar",
    keepEditing: "Seguir editando",
    account: "Cuenta",
    uncategorized: "Sin categoría",
    retry: "Reintentar",
  },
  accounts: {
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
  },
  search: {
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
  },
  navigation: {
    dashboard: "Panel",
    accounts: "Cuentas",
    transactions: "Transacciones",
    scheduledTransactions: "Transacciones programadas",
    calendar: "Calendario",
    creditCards: "Tarjetas de crédito",
    creditCardMonitoring: "Seguimiento de tarjetas de crédito",
    categories: "Categorías",
    budgets: "Presupuestos",
    goals: "Objetivos",
    reports: "Informes",
    notes: "Notas",
    subscriptions: "Suscripciones",
    sqliteMonitor: "Monitor de SQLite",
    settings: "Configuración",
    sendFeedback: "Enviar comentarios",
    supportDevelopment: "Apoyo y Comentarios",
    localBackup: "Copia de seguridad local",
    googleDriveBackup: "Copia de seguridad de Google Drive",
    language: "Idioma",
    currencySetup: "Configuración de moneda",
    menu: "MENÚ",
    openMenu: "Abrir menú de navegación",
    closeMenu: "Cerrar menú de navegación",
    moreFeatures: "Más funciones",
    moreFeaturesDescription:
      "Mostrar u ocultar elementos opcionales del menú. Puedes cambiarlos cuando quieras.",
    resetSimpleMenu: "Restablecer menú simple",
    scrollDown: "Desplazar hacia abajo para ver más elementos",
    scrollLeft: "Desplazar hacia la izquierda para ver más elementos",
    scrollRight: "Desplazar hacia la derecha para ver más elementos",
  },
  brand: {
    tagline: "Mejora financiera continua",
    logoAccessibility: "Logotipo de %{name}",
  },
  sync: {
    localOnly: "Solo local",
    syncing: "Sincronizando...",
    synced: "Sincronizado",
    waitingNetwork: "Esperando Wi-Fi",
    failed: "Error al sincronizar",
    notSynced: "Aún no sincronizado",
    updateAvailable: "Actualización disponible",
    accessibility:
      "Estado de sincronización: %{label}. Toca para abrir la configuración.",
  },
  scheduledBackup: {
    title: "Copia programada",
    description:
      "Sube una copia completa sin contraseña a diario, semanal o mensualmente al abrir la app.",
    lastRun: "Última copia programada: %{time}",
    neverRun: "Nunca",
    proTitle: "Copias programadas en Google Drive",
    proDescription:
      "Sube automáticamente copias completas a Google Drive según tu horario con Kaizen Pro.",
  },
  quickSync: {
    title: "Sincronización Rápida",
    description: "Sincroniza cambios con Google Drive cuando cambian tus datos",
    networkLabel: "Sincronizar mediante",
    wifiOnly: "Solo Wi-Fi",
    wifiOnlyDescription: "Solo sincronizar al conectarse a Wi-Fi",
    anyNetwork: "Wi-Fi y Datos móviles",
    anyNetworkDescription: "Sincronizar por Wi-Fi o datos móviles",
    syncAttachmentsTitle: "Sincronizar fotos y archivos de recibos",
    syncAttachmentsDescription:
      "Subir automáticamente fotos y archivos de recibos a Google Drive",
    statusLabel: "Estado",
    lastSynced: "Última sincronización: %{time}",
    neverSynced: "Nunca sincronizado",
    syncNow: "Sincronizar ahora",
    syncingNow: "Sincronizando...",
    restore: "Restaurar",
    restoring: "Restaurando...",
    restoreFailed: "No se pudo restaurar la copia de Quick Sync.",
    restoreConfirmTitle: "¿Restaurar Quick Sync?",
    restoreConfirmMessage:
      "Esto reemplaza todos los datos locales con el archivo Quick Sync más reciente de Google Drive. Se guarda una copia de seguridad en memoria y se restaura automáticamente si falla la validación.",
    restoreConfirmAction: "Restaurar",
    deviceLabelTitle: "Etiqueta del dispositivo (opcional)",
    deviceLabelSave: "Guardar",
    deviceLabelSaved: "Etiqueta del dispositivo guardada.",
    deviceLabelReset: "Etiqueta del dispositivo restablecida.",
    deviceLabelShownAs: "Visible para otros dispositivos como: %{label}",
    conflictTitle: "Se encontraron datos más recientes de Quick Sync",
    conflictSubtitle:
      "Otro dispositivo subió un archivo de Quick Sync más reciente a Google Drive. Elige cómo continuar antes de sincronizar.",
    conflictUpdatedByLabel: "Actualizado por",
    conflictUnknownDevice: "Otro dispositivo",
    conflictDriveUpdatedLabel: "Actualizado en Google Drive",
    conflictLocalSyncedLabel: "Última sincronización local",
    conflictHasLocalChanges: "Este dispositivo tiene cambios locales sin sincronizar",
    conflictNoLocalChanges: "No se detectaron cambios locales sin sincronizar",
    conflictRestoreAction: "Restaurar datos de Quick Sync",
    conflictRestoreWarning:
      "Si tienes cambios sin sincronizar en este dispositivo, no se guardarán y deberás volver a ingresarlos.",
    conflictOverwriteAction: "Sobrescribir datos",
    conflictOverwriting: "Sobrescribiendo...",
    conflictOverwriteWarning:
      "Esto sobrescribirá cualquier cambio más reciente guardado en el archivo Quick Sync de Google Drive.",
    conflictOverwriteFailed: "No se pudo sobrescribir el archivo de Quick Sync.",
    conflictDecideLater: "Decidir más tarde",
    conflictReviewAction: "Revisar actualización",
    conflictBannerCopy:
      "Actualizado por %{device} el %{time}. La sincronización automática está en pausa hasta que elijas restaurar o sobrescribir.",
  },
  settings: {
    soundAndHapticsSection: "Sonido y Vibración",
    hapticsMaster: "Vibración Háptica",
    hapticsMasterSubtitle: "Vibraciones táctiles durante acciones",
    hapticsTransactions: "Registrar y Editar Transacciones",
    hapticsCalculator: "Toques de Calculadora y Teclado",
    hapticsAlerts: "Alertas de Presupuesto y Metas",
    hapticsDestructive: "Acciones de Eliminar y Papelera",
    hapticsDisabledHint:
      "Nota: Si la vibración táctil está desactivada en los ajustes del sistema de tu teléfono, no se sentirá la háptica.",
    testHaptics: "Probar háptica",
    testSound: "Probar sonido",
    soundMaster: "Efectos de sonido",
    soundMasterSubtitle: "Campana de audio para acciones en la app",
    soundTransactions: "Registrar y editar transacciones",
    soundCalculator: "Toques de calculadora y teclado",
    soundAlerts: "Alertas de presupuesto y metas",
    soundDestructive: "Acciones de eliminación",
    soundOnSave: "Reproducir Sonido al Guardar",
    soundOnSaveSubtitle: "Breve campanilla al registrar una transacción",
    backupDataSection: "COPIA DE SEGURIDAD Y DATOS",
    appearanceProfileSection: "APARIENCIA Y PERFIL",
    interactionsSection: "INTERACCIONES Y RESPUESTA",
    defaultsSection: "VALORES PREDETERMINADOS",
    notificationsSection: "NOTIFICACIONES Y WIDGETS",
    aboutSupportSection: "ACERCA DE Y SOPORTE",
    stealthModeTitle: "Modo Privacidad (Ocultar Saldos)",
    stealthModeDescription:
      "Ocultar saldos de cuenta y cifras financieras en toda la app",
    generalSection: "GENERAL",
    profileSection: "PERFIL",
    nicknameTitle: "Apodo (Nickname)",
    nicknameDescription: "Nombre personalizado mostrado en tu panel",
    nicknameNotSet: "No configurado",
    editNicknameTitle: "Editar apodo",
    editNicknamePrompt:
      "Introduce el nombre con el que te gustaría que te llamemos en el panel.",
    nicknameSave: "Guardar",
    nicknameCancel: "Cancelar",
    nicknameDismissAccessibility: "Cerrar diálogo de apodo",
    nicknameSaveError: "No se pudo guardar tu apodo. Inténtalo de nuevo.",
    preferenceSaveError: "No se pudo guardar ese ajuste. Inténtalo de nuevo.",
    localizationSection: "LOCALIZACIÓN",
    themeTitle: "Tema",
    defaultAccountExpenseLabel: "Cuenta predeterminada (Gastos)",
    defaultAccountIncomeLabel: "Cuenta predeterminada (Ingresos)",
    defaultAccountGroupsViewLabel: "Vista predeterminada de grupos de cuentas",
    defaultAccountGroupsViewDescription:
      "Elige si los grupos de cuentas inician expandidos o colapsados",
    accountsGroupViewExpanded: "Expandido",
    accountsGroupViewCollapsed: "Colapsado",
    resetDataAccessibility:
      "Restablecer todos los datos de la app. Toca para continuar.",
    languageSection: "IDIOMA",
    languageTitle: "Idioma",
    languageSystemValue: "Predeterminado del sistema · %{language}",
    languageAccessibility: "Idioma actual: %{language}. Toca para cambiarlo.",
    currencySection: "MONEDA Y NÚMEROS",
    currencySetup: "Configuración de moneda",
    currencySetupDescription: "Moneda, signos, decimales y colores de importes",
    currencySetupAccessibility: "Configurar la moneda y el formato numérico",
    remindersTitle: "Recordatorios",
    remindersDescription: "Registro diario y alertas de facturas por vencer",
    remindersAccessibility: "Configurar recordatorios",
    remindersSyncFailedTitle: "No se pudieron actualizar algunos recordatorios",
    remindersSyncFailedSubtitle:
      "Tus preferencias se guardaron localmente, pero no se pudieron programar todas las notificaciones del dispositivo. Toca Reintentar.",
    remindersLoadFailedTitle: "No se pudieron cargar los recordatorios",
    remindersLoadFailedSubtitle:
      "No se pudieron leer tus preferencias de recordatorios desde el almacenamiento local. Toca Reintentar.",
    remindersSaveFailedTitle: "No se pudo guardar la preferencia",
    remindersSaveFailedSubtitle:
      "Se mantuvo tu configuración anterior porque no se pudo actualizar el almacenamiento local. Inténtalo de nuevo.",
    widgetsTitle: "Widgets de Pantalla de Inicio",
    widgetsDescription:
      "Agrega acciones rápidas y resúmenes de dinero a tu pantalla de inicio",
    widgetsAccessibility: "Abrir galería de widgets",
    guideHelperTitle: "Asistente de guía",
    guideHelperDescription:
      "Muestra un botón Guía arrastrable en las pantallas para repetir los recorridos",
    quickSearchTitle: "Búsqueda Rápida",
    quickSearchDescription:
      "Mostrar botón de búsqueda en cabecera y navegación para ir rápido a funciones",
    kaiKnowledgeTitle: "Administrar Conocimiento de Kai",
    kaiKnowledgeDescription:
      "Enseña a Kai palabras clave para acciones, categorías y cuentas",
    kaiChatModeTitle: "Modo de Chat con Kai",
    kaiChatModeSubtitle: "Revisar primero o autoguardar",
    gesturesTitle: "Gestos",
    gesturesAccessibility: "Gestos: %{action}. Toca para configurar.",
    gesturesSubtitle: "Atajos de agitación y acciones rápidas",
    shakeGestureTitle: "Agitar el Dispositivo",
    shakeGestureDescription:
      "Agita rápidamente tu teléfono desde cualquier pantalla para abrir tu acción rápida seleccionada.",
    shakeActionChatWithKai: "Chatear con Kai",
    shakeActionChatWithKaiDescription:
      "Abre el asistente de IA para registrar transacciones con lenguaje natural",
    shakeActionManualEntry: "Entrada Manual",
    shakeActionManualEntryDescription:
      "Abre directamente el formulario estándar de transacciones",
    shakeActionDisabled: "Desactivado",
    shakeActionDisabledDescription:
      "No activar ninguna acción cuando se agite el dispositivo",
    testShakeGesture: "Probar Acción Seleccionada",
    testShakeGestureDev: "Simular Gesto de Agitación (Dev)",
    testShakeGestureDevDescription:
      "Activa la acción de agitación configurada para probar sin agitar físicamente",
    shakeDisabledAlert:
      "El gesto de agitación está actualmente desactivado. Selecciona Chatear con Kai o Entrada Manual para probar.",
    defaultAccountsSection: "CUENTAS PREDETERMINADAS",
    expense: "Gastos",
    income: "Ingresos",
    defaultAccountNone: "Ninguna (Primera disponible)",
    defaultAccountPickerNone: "Ninguna (Primera cuenta disponible)",
    defaultExpenseAccessibility:
      "Cuenta de gastos predeterminada: %{account}. Toca para cambiarla.",
    defaultIncomeAccessibility:
      "Cuenta de ingresos predeterminada: %{account}. Toca para cambiarla.",
    defaultExpenseTitle: "Cuenta de gastos predeterminada",
    defaultIncomeTitle: "Cuenta de ingresos predeterminada",
    availablePocket: "Disponible",
    backupSection: "COPIA DE SEGURIDAD Y SINCRONIZACIÓN",
    localBackupAccessibility: "Administrar copias de seguridad locales",
    localBackupDescription:
      "Crear, exportar o restaurar una copia en el dispositivo",
    googleDriveAccessibility: "Administrar copias de seguridad de Google Drive",
    googleDrive: "Google Drive",
    googleDriveDescription: "Conectar, crear o restaurar una copia en la nube",
    backupPaused: "Copia de seguridad en pausa",
    backupPausedDescription:
      "Los registros de ejemplo son temporales y no se suben a Google Drive. Inicia un espacio de trabajo personal para activar la copia de seguridad.",
    appearanceSection: "TEMAS Y COLORES PREDEFINIDOS",
    themeAccessibility: "Tema actual: %{theme}. Toca para cambiarlo.",
    followingAppearance: "Siguiendo la apariencia del dispositivo",
    paletteSaved: "Tema %{mode}",
    light: "claro",
    dark: "oscuro",
    sourceManagementSection: "ADMINISTRACIÓN DE RECURSOS",
    hexColors: "Colores hexadecimales",
    hexColorsAccessibility:
      "Administrar colores hexadecimales. Hay %{count} colores disponibles.",
    securitySection: "SEGURIDAD Y PRIVACIDAD",
    securityMenuTitle: "Contraseña y huella digital",
    securityMenuSubtitleConfigured: "Protegida · Contraseña activa",
    securityMenuSubtitleNotConfigured: "No configurada · Toca para configurar",
    securityMenuAccessibility:
      "Abrir ajustes de seguridad. Configurar contraseña y desbloqueo biométrico.",
    usageAnalytics: "Compartir análisis de uso anónimos",
    usageAnalyticsDescription:
      "Comparte patrones de uso de funciones para ayudar a mejorar Kaizen. Nunca recopila montos, notas ni saldos.",
    crashReports: "Informes de fallos y diagnóstico",
    crashReportsDescription:
      "Informa automáticamente de bloqueos y problemas de velocidad para ayudarnos a corregir errores rápidamente.",
    privacyDataGuarantee:
      "100% Offline-First: Las cifras financieras, números de cuenta, transacciones y notas permanecen privados en tu dispositivo y nunca se transmiten.",
    dangerZone: "ZONA DE PELIGRO",
    resetData: "Restablecer datos",
    resetDataDescription:
      "Borra permanentemente todos los datos locales y comienza de nuevo.",
    aboutSection: "ACERCA DE",
    versionHistory: "Historial de versiones",
    versionHistoryDescription: "Consulta qué cambió en cada versión de la app",
    versionHistoryAccessibility: "Abrir el historial de versiones",
    developerMessage: "Mensaje y meta del desarrollador",
    developerMessageSubtitle:
      "Una carta de John Paul Arellano sobre nuestra misión y educación financiera",
    developerMessageAccessibility: "Leer mensaje y meta del desarrollador",
    supportDevelopment: "Apoyar el Desarrollo",
    supportDevelopmentSubtitle:
      "Valora Kaizen en Google Play, comparte con amigos o envía comentarios",
    supportDevelopmentAccessibility: "Abrir opciones de apoyo al desarrollo",
    privacy: "Privacidad",
    privacySubtitle: "Lee nuestra política de privacidad en línea",
    privacyAccessibility: "Abrir el sitio web de la política de privacidad",
    privacyOpenError:
      "No se pudo abrir el sitio web de la política de privacidad.",
    terms: "Términos",
    termsSubtitle: "Lee los términos de uso de Kaizen Finance",
    termsAccessibility: "Abrir el sitio web de los términos",
    termsOpenError: "No se pudo abrir el sitio web de los términos.",
    appVersion: "Versión de la app",
    buildReleased: "Lanzamiento",
    buildDevelopment: "Desarrollo",
    tierPro: "Pro",
    tierFree: "Gratis",
    developerModeEnabledTitle: "Modo desarrollador activado",
    developerModeEnabledMessage: "SQLite Monitor ya está en el menú.",
    developerSection: "DESARROLLADOR",
    developerMode: "Modo desarrollador",
    developerModeDescription: "Mostrar SQLite Monitor en el menú de navegación",
    sqliteMonitor: "SQLite Monitor",
    sqliteMonitorDescription:
      "Explorar tablas y ejecutar SQL en este dispositivo",
    moreToolsSection: "MÁS HERRAMIENTAS",
    moreToolsDescription:
      "Mostrar pantallas extra en el menú cuando las necesites",
    navCalendar: "Calendario",
    navCreditCards: "Tarjetas de crédito",
    navCategories: "Categorías",
    navBudgets: "Presupuestos",
    navGoals: "Metas",
    navReports: "Informes",
    navNotes: "Notas",
    navSubscriptions: "Suscripciones",
  },
  currency: {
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
  },
  backupSchedule: {
    frequencyLabel: "Frecuencia",
    daily: "Diaria",
    weekly: "Semanal",
    monthly: "Mensual",
    timeLabel: "Hora",
    timeDescription: "Se ejecuta después de esta hora cuando abres la app",
    timeAccessibility: "Hora de copia de seguridad: %{time}",
    dayOfWeekLabel: "Día de la semana",
    dayOfMonthLabel: "Día del mes",
    dayOfMonthDescription: "Usa los días 1–28 de cada mes",
    earlierDayAccessibility: "Día anterior del mes",
    laterDayAccessibility: "Día siguiente del mes",
    weekdays: {
      sun: "Dom",
      mon: "Lun",
      tue: "Mar",
      wed: "Mié",
      thu: "Jue",
      fri: "Vie",
      sat: "Sáb",
    },
  },
  localBackup: {
    helpAccessibility: "Información de almacenamiento",
    helpTitle: "Acerca del almacenamiento y copias locales",
    helpMessage:
      "Las copias locales siguen disponibles tras actualizaciones normales de la app, pero desinstalar la app o borrar sus datos puede eliminarlas. Las copias automáticas conservan las 7 más recientes. Exporta una copia para guardar un respaldo independiente en Archivos, Drive o almacenamiento en la nube.",
    summaryReadyTitle: "Tu copia más reciente está lista",
    summaryErrorTitle: "No se pudieron cargar las copias locales",
    summaryCheckingTitle: "Comprobando copias locales...",
    summaryCheckingDescription: "Leyendo tu copia local más reciente",
    summaryEmptyTitle: "Aún no hay copia local",
    summaryEmptyDescription: "Aún no se ha creado ninguna copia",
    retry: "Reintentar",
    retryLoadingAccessibility: "Reintentar cargar las copias locales",
    retrySavedAccessibility: "Reintentar cargar las copias guardadas",
    dismiss: "Cerrar",
    dismissStatusAccessibility: "Cerrar estado de copia automática",
    sampleTitle: "Espacio de ejemplo",
    sampleBody:
      "La creación y programación de copias está en pausa para los datos de ejemplo. Aún puedes importar o restaurar una copia personal.",
    sectionActions: "ACCIONES DE COPIA",
    sectionAutomatic: "COPIAS AUTOMÁTICAS",
    backUpNow: "Crear copia ahora",
    importBackup: "Importar copia",
    restoreFromLocal: "Restaurar desde copia local",
    backUpAutomatically: "Crear copias automáticamente",
    automaticSwitchAccessibility: "Copias automáticas",
    proChip: "PRO",
    automaticFailedTitle: "Falló la última copia automática",
    automaticWarningTitle: "La copia automática requiere atención",
    unknownDate: "Fecha desconocida",
    listModal: {
      title: "Restaurar desde copia local",
      description: "Elige una copia guardada dentro de esta app.",
      closeAccessibility: "Cerrar",
      closeBackdropAccessibility: "Cerrar lista de copias locales",
      countSingular: "1 copia",
      countPlural: "%{count} copias",
      loadingAccessibility: "Cargando copias de seguridad...",
      errorTitle: "No se pudieron cargar las copias guardadas",
      refreshErrorTitle: "No se pudo actualizar la lista de copias",
      emptyTitle: "No hay copias guardadas",
      emptyDescription:
        "Crea una copia primero o usa Importar copia para elegir un archivo exportado.",
    },
    row: {
      kindManual: "Copia manual",
      kindAutomatic: "Copia automática",
      kindSafety: "Copia de seguridad",
      protected: "Protegida",
      unprotected: "Sin contraseña",
      invalidDamaged: "%{name} · Inválida o dañada",
      exportAccessibility: "Exportar copia del %{date}",
      restoreAccessibility: "Restaurar copia del %{date}",
      deleteAccessibility: "Eliminar copia del %{date}",
    },
    operations: {
      creating: "Creando copia local...",
      importing: "Comprobando archivo de copia...",
      exporting: "Preparando exportación de copia...",
      restoring: "Restaurando copia local...",
      deleting: "Eliminando copia...",
      configuring: "Actualizando programación automática...",
    },
    confirmRestore: {
      title: "¿Reemplazar los datos locales?",
      confirm: "Restaurar",
      message:
        "¿Restaurar %{date}? Esto reemplaza todos los datos financieros locales actuales. Primero se guardará una copia de seguridad previa.",
    },
    confirmDelete: {
      title: "¿Eliminar copia de seguridad?",
      confirm: "Eliminar",
      message:
        "Esto elimina la copia seleccionada de esta app. Las copias exportadas no se ven afectadas.",
    },
    recordsOnly: {
      title: "¿Continuar sin archivos adjuntos?",
      confirmCreate: "Guardar copia solo de registros",
      confirmRestore: "Restaurar con copia de seguridad solo de registros",
      messageSizeLimit:
        "Tu base de datos y los archivos adjuntos superan el límite de 32 MiB para copias portátiles. Puedes continuar con una copia solo de registros: se guardarán tus registros financieros, pero los archivos de recibos y notas no se incluirán.",
      messageAttachmentLimit:
        "Tu espacio de trabajo tiene demasiados archivos adjuntos de recibos o notas para una sola copia portátil. Puedes continuar con una copia solo de registros: se guardarán tus registros financieros y los archivos del dispositivo no se modificarán, pero los adjuntos no se incluirán.",
      messageMissingOrChanged:
        "Faltan o cambiaron uno o más archivos adjuntos de recibos o notas en este dispositivo. Puedes continuar con una copia solo de registros: se guardarán tus registros financieros y los archivos intactos no se modificarán, pero los adjuntos no se incluirán.",
    },
    noticeTitle: {
      success: "Copia local actualizada",
      warning: "La copia requiere atención",
      error: "Error en la copia de seguridad",
    },
    toast: {
      frequencyUpdated: "Frecuencia de copia actualizada",
      frequencyUpdatedDesc: "Copias automáticas %{frequency} programadas.",
      automaticEnabled: "Copias automáticas activadas",
      automaticEnabledDesc: "Configuradas como copias %{frequency}.",
      automaticDisabled: "Copias automáticas desactivadas",
      scheduleUpdated: "Programación de copia actualizada",
      scheduleWeeklyDesc: "Programada cada semana el %{weekday}.",
      scheduleMonthlyDesc: "Programada cada mes el día %{day}.",
      scheduleTimeDesc: "Programada para las %{time}.",
      scheduleUpdateFailed: "No se pudo actualizar la programación",
    },
    frequencyWord: {
      daily: "diarias",
      weekly: "semanales",
      monthly: "mensuales",
    },
    protectionWord: {
      protected: "Copia protegida con contraseña",
      unprotected: "Copia sin contraseña",
    },
    notices: {
      saved:
        "%{protection} guardada en esta app (%{size}). Exporta una copia si quieres conservarla al desinstalar.",
      savedRecordsOnly:
        "%{protection} solo de registros guardada en esta app (%{size}). Los archivos adjuntos de recibos y notas no se incluyeron en esta copia.",
      savedRefreshFailed:
        "%{protection} guardada en esta app (%{size}), pero no se pudo actualizar la lista de copias. Usa Reintentar para recargarla.",
      savedRecordsOnlyRefreshFailed:
        "%{protection} solo de registros guardada en esta app (%{size}), pero no se pudo actualizar la lista de copias. Usa Reintentar para recargarla.",
      deletedRefreshFailed:
        "Copia eliminada, pero no se pudo actualizar la lista de copias. Usa Reintentar para recargarla.",
      scheduleInitialBackupFailed:
        "Tu programación automática se guardó, pero no se pudo completar la copia inicial. %{reason}",
      automaticPruneWarning:
        "Tu copia automática más reciente se guardó, pero no se pudieron limpiar las copias anteriores.",
      restoredSuccess: "Copia del %{date} restaurada correctamente.",
      restoredActive: "Copia del %{date} restaurada y ahora está activa.",
      safetySavedNote: "Se guardó una copia de seguridad previa.",
      safetyRecordsOnlyNote:
        "Se guardó una copia de seguridad previa solo de registros (sin archivos de recibos ni notas).",
      legacyAttachmentNote:
        "Esta copia antigua solo contiene registros de adjuntos. Los archivos de recibos o documentos perdidos no se pueden recuperar desde ella.",
      postRestoreCleanupWarning:
        "La limpieza posterior a la restauración informó un problema. Reinicia la app si algo parece desactualizado.",
      postRestoreSyncPaused:
        "Quick Sync se pausó porque ocurrió otro cambio durante la restauración.",
    },
    errors: {
      generic: "Error en la operación de copia local.",
      incorrectPassphrase:
        "Contraseña incorrecta o el archivo de copia está dañado.",
      invalidBackup: "Este archivo no es una copia válida de Kaizen Finance.",
      storageFull:
        "No hay suficiente espacio en el dispositivo para guardar esta copia.",
      restoreStorageFull:
        "No hay suficiente espacio en el dispositivo para restaurar esta copia.",
      fileUnavailable: "Ese archivo de copia ya no está disponible.",
      webUnavailable:
        "Las copias locales están disponibles en las apps de iOS y Android.",
      tooManyAttachments:
        "Hay demasiados archivos adjuntos para una sola copia portátil.",
      tooLarge:
        "Esta copia supera el tamaño máximo permitido de 32 MiB para copias portátiles.",
      attachmentMissingOrChanged:
        "Falta o cambió un archivo adjunto. Descarga los adjuntos faltantes antes de crear la copia.",
      rollbackFailed:
        "Falló la restauración y no se pudo recuperar la base de datos original. Recupera tus datos desde la copia de seguridad previa.",
    },
    passphrase: {
      createTitle: "Protección de la copia",
      restoreTitle: "Desbloquear copia",
      createSubtitle:
        "Elige si esta copia necesitará una contraseña para restaurarse.",
      restoreSubtitle:
        "Ingresa la contraseña usada cuando se creó esta copia.",
      dismissAccessibility: "Cerrar formulario de contraseña",
      closeAccessibility: "Cerrar",
      noPasswordLabel: "Sin contraseña",
      noPasswordDescription:
        "Restaura sin contraseña. Cualquiera con el archivo podrá leerlo.",
      usePasswordLabel: "Usar una contraseña",
      usePasswordDescription:
        "Cifra la copia. Necesitarás esta contraseña para restaurarla.",
      passwordAccessibility: "Contraseña de la copia",
      passwordPlaceholder: "Al menos 12 caracteres",
      confirmAccessibility: "Confirmar contraseña de la copia",
      confirmPlaceholder: "Confirmar contraseña",
      warningUnencrypted:
        "Esta copia no estará cifrada. Mantén seguros el archivo y tu dispositivo.",
      warningPassword:
        "Kaizen Finance no puede recuperar una contraseña olvidada.",
      cancel: "Cancelar",
      createAction: "Crear copia",
      restoreAction: "Restaurar",
      checkTitle: "Revisa la protección de la copia",
      errorTooShort: "Usa al menos 12 caracteres.",
      errorTooLong: "Usa como máximo 128 caracteres.",
      errorMismatch: "Las contraseñas no coinciden.",
    },
  },
  googleDriveBackup: {
    attachmentsIncluded: "Incluye los archivos adjuntos",
    attachmentRecordsOnly: "Solo registros; no incluye archivos adjuntos",
    attachmentCoverage: "Las copias nuevas incluyen los archivos adjuntos. Las antiguas solo contienen registros y no recuperan archivos perdidos.",
    helpTitle: "Acerca de la copia en Google Drive",
    helpMessage:
      "Guarda una copia exportada de tu base de datos financiera en Google Drive y restáurala en otro dispositivo. Conecta tu cuenta, crea copias cuando quieras y elige un archivo guardado al restaurar.",
    loading: "Cargando copia de Google Drive...",
    loadingBackups: "Cargando copias de seguridad...",
    onboardingQuickSyncPromptTitle: "Copia Quick Sync encontrada",
    onboardingQuickSyncPromptMessage:
      "Encontramos un archivo Quick Sync automático en Google Drive. Restáuralo para obtener los datos más recientes, o elige una copia cifrada completa.",
    restoreQuickSyncTitle: "Restaurar Quick Sync",
    restoreQuickSyncDescription: "Última sincronización automática del %{date}",
    restoreQuickSyncAction: "Restaurar Quick Sync",
    restoreQuickSyncUseFullBackup: "Elegir copia completa",
    restoreQuickSyncConfirmTitle: "¿Restaurar Quick Sync?",
    restoreQuickSyncConfirmMessage:
      "Esto reemplaza todos los datos locales con tu archivo Quick Sync y vuelve a activar Quick Sync en este dispositivo.",
    disconnectAction: "Desconectar",
  },
  language: {
    helpTitle: "Acerca del idioma",
    helpMessage:
      "Elige el idioma para la navegación y la configuración. El predeterminado del sistema sigue el idioma del dispositivo cuando hay una traducción compatible.",
    searchPlaceholder: "Buscar idiomas",
    searchAccessibility: "Buscar idiomas",
    systemDefault: "Predeterminado del sistema",
    systemDefaultDescription: "Actualmente %{language}",
    selectedAccessibility: "%{language}, seleccionado",
    optionAccessibility: "Usar %{language}",
    moreComingSoon: "Próximamente habrá más idiomas.",
    noResultsTitle: "No se encontraron idiomas",
    noResultsDescription: "Prueba otro nombre de idioma o código regional.",
    saveErrorMessage: "No se pudo guardar tu elección de idioma. Inténtalo de nuevo.",
  },
  scheduledTransactions: {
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
  },
  themePicker: {
    closeAccessibility: "Cerrar selector de tema",
    title: "Elegir apariencia",
    subtitle:
      "Previsualiza toda la paleta de la aplicación antes de salir de esta pantalla.",
    followDevice: "Seguir la apariencia del dispositivo",
    followDeviceDescription: "Paper en modo claro e Ink en modo oscuro.",
    palettes: "PALETAS",
    choices: "%{count} opciones",
    tabPresets: "Paletas",
    tabCustomStudio: "Estudio Personalizado",
    customBannerTitle: "Estudio de Tema Personalizado",
    customBannerSubtitle:
      "Diseña tu propia combinación de colores y tinte de superficie.",
    customBannerActive: "Tu tema de color personalizado está activo.",
    customizeAction: "Personalizar",
    filterAll: "Todos",
    livePreview: "VISTA PREVIA EN VIVO",
    activeBadge: "Activo",
    baseModeLabel: "Modo Base",
    modeLight: "Claro",
    modeDark: "Oscuro",
    modeOled: "Negro OLED",
    presetCardAccessibility: "%{name}, tema %{mode}",
    surfaceTintLabel: "Tinte de Superficie y Tarjetas",
    surfaceTintHint: "Integra tu color principal en los fondos y tarjetas.",
    tintNeutral: "Neutro",
    tintSubtle: "Sutil",
    tintRich: "Intenso",
    primaryColorLabel: "Color Principal",
    primaryColorHint: "Botones, pestañas activas y resaltados principales.",
    primaryUsedFor:
      "Aplicado a: Botones de acción (Guardar/Agregar), pestañas activas, botón flotante (+), chips seleccionados y barras de progreso.",
    accentColorLabel: "Color de Acento",
    accentColorHint: "Resaltados secundarios, insignias y gráficos.",
    accentUsedFor:
      "Aplicado a: Destacados del asistente Kai AI, métricas secundarias en informes (tasa de ahorro) y alertas de notificación.",
    applyCustomTheme: "Aplicar Tema Personalizado",
    applyingTheme: "Aplicando tema...",
    unlockCustomThemePro: "Desbloquear Pro para Aplicar Tema",
    customShadeLabel: "Ajustar brillo y tonalidad",
  },
  subscriptions: {
    title: "Suscripciones",
    monthlyBurnRate: "Gasto Mensual Fijo",
    perMonth: "/ mes",
    yearlyProjected: "Proyección Anual",
    activeCount: "%{count} Activas",
    dueIn7Days: "%{count} vencen esta semana",
    trialsActive: "%{count} en Prueba",
    filterAll: "Todas",
    filterActive: "Activas",
    filterTrial: "Prueba Gratuita",
    filterPaused: "Pausadas",
    filterCancelled: "Canceladas",
    filterArchived: "Archivadas",
    cycleWeekly: "Semanal",
    cycleMonthly: "Mensual",
    cycleQuarterly: "Trimestral",
    cycleSemiAnnual: "Semestral",
    cycleYearly: "Anual",
    cycle_weekly: "/ sem",
    cycle_monthly: "/ mes",
    cycle_quarterly: "/ trim",
    cycle_semi_annual: "/ 6meses",
    cycle_yearly: "/ año",
    statusPaused: "Pausada",
    statusCancelled: "Cancelada",
    trialEndsToday: "La prueba termina hoy",
    trialEndsTomorrow: "La prueba termina mañana",
    trialEndsInDays: "La prueba termina en %{count}d",
    dueToday: "Vence hoy",
    dueTomorrow: "Mañana",
    inDays: "En %{count} días",
    overdueDays: "%{count}d vencida",
    markPaid: "Marcar Pagada",
    recordPaymentTitle: "Registrar Pago",
    paymentDate: "Fecha de Transacción",
    selectPaymentAccount: "Cuenta de Pago",
    rollForwardNotice:
      "Esto registrará un gasto en su libro mayor y avanzará la cuenta regresiva de renovación al siguiente ciclo.",
    confirmPayment: "Confirmar Pago",
    newSubscription: "Nueva Suscripción",
    editSubscription: "Editar Suscripción",
    quickPresets: "Servicios Populares",
    nameLabel: "Nombre de Suscripción",
    namePlaceholder: "ej. Netflix, Spotify, Gimnasio",
    amountLabel: "Importe / Costo",
    amountPositive: "Introduce un importe mayor que cero, incluido el costo de renovación tras la prueba.",
    checkDetails: "Revisa los detalles de la suscripción",
    billingCycle: "Ciclo de Facturación",
    paymentAccount: "Pagado Desde Cuenta",
    selectAccount: "Seleccionar Cuenta",
    category: "Categoría",
    selectCategory: "Seleccionar Categoría",
    activeStatusTitle: "Suscripción Activa",
    activeStatusHelp: "Ayuda sobre el Estado de la Suscripción",
    activeStatusDesc:
      "Cuando está activa, las renovaciones y recordatorios se registran normalmente. Pausarla detiene las alertas de vencimiento y pagos programados.",
    freeTrialTitle: "Modo de Prueba Gratuita",
    freeTrialDesc:
      "Marca esta suscripción como prueba con alertas anticipadas para que puedas cancelar antes de que se cobre.",
    autoPostTitle: "Publicar Automáticamente en Libro",
    autoPostDesc:
      "Genera automáticamente una transacción de gasto en tu libro en la fecha de renovación programada.",
    cancellationUrlLabel: "Enlace Web de Gestión / Cancelación",
    firstBillingDate: "Primera Factura / Próxima Renovación",
    firstBillingDateDesc:
      "La fecha base utilizada para calcular los ciclos de facturación y cuentas regresivas.",
    selectBillingDate: "Seleccionar Fecha",
    exactDay: "Día exacto",
    cycleDescWeekly: "Facturado cada %{day} de la semana",
    cycleDescMonthly: "Facturado el día %{day} de cada mes",
    cycleDescQuarterly: "Facturado cada 3 meses el día %{day} (próximo: %{date})",
    cycleDescSemiAnnual: "Facturado cada 6 meses el día %{day} (próximo: %{date})",
    cycleDescYearly: "Facturado anualmente cada %{date}",
    trialDuration: "Duración de la Prueba",
    customDate: "Fecha Personalizada",
    trialEndsAtTitle: "Fecha de Vencimiento de Prueba",
    trialSummaryCaption: "La prueba termina el %{date} (%{daysLeft})",
    reminderLeadDays: "Avisarme Antes de Renovar",
    reminderSummary: "Recordatorio emitido %{days} días antes.",
    noReminders: "Sin recordatorios programados.",
    contractEndsOn: "Vencimiento de Contrato / Finaliza el",
    contractEndsOnDesc:
      "Fecha opcional de finalización de contrato o promoción donde cesa la facturación.",
    noExpiration: "Sin fecha de finalización (continuo)",
    freeTrialHelp: "Ayuda sobre Prueba Gratuita",
    freeTrialHelpTitle: "Acerca del Modo de Prueba Gratuita",
    freeTrialHelpMessage:
      "Marca esta suscripción como prueba activa. Recibirás recordatorios anticipados para que puedas cancelar antes de que se cargue en tu tarjeta.",
    autoPostHelp: "Ayuda sobre Publicación Automática",
    autoPostHelpTitle: "Acerca de la Publicación Automática en Libro",
    autoPostHelpMessage:
      "Cuando está activado, se registra automáticamente una transacción de gasto en tu libro en cada fecha de renovación sin confirmación manual.",
    notesPlaceholder: "Nivel del plan, recordatorio de credenciales, etc.",
    searchPlaceholder: "Buscar suscripciones, servicios, facturas...",
    emptyTitle: "Sin Suscripciones Registradas",
    emptyDescription:
      "Realiza el seguimiento de membresías, streaming, gimnasio y facturas en un solo lugar con cuentas regresivas de renovación.",
    addFirstAction: "Añadir Suscripción",
    addSubscription: "Añadir Suscripción",
    noMatchTitle: "No se encontraron suscripciones coincidentes",
    noMatchDescription: "Intenta cambiar los términos de búsqueda o de pestaña.",
    createdToast: "Suscripción agregada",
    updatedToast: "Suscripción actualizada",
    deletedToast: "Suscripción eliminada",
    archivedToast: "Suscripción archivada",
    restoredToast: "Suscripción restaurada",
    pausedToast: "Suscripción pausada",
    resumedToast: "Suscripción reanudada",
    paymentRecordedToast: "Pago registrado para %{name}",
    manageOnline: "Gestionar",
    resume: "Reanudar",
    pause: "Pausar",
    restore: "Restaurar",
    deletePermanently: "Eliminar permanentemente",
    deleteConfirmTitle: "Eliminar Suscripción",
    deleteConfirmMessage:
      '¿Estás seguro de que deseas eliminar permanentemente "%{name}"? Las transacciones de gastos anteriores en tus cuentas no se eliminarán.',
    archiveConfirmTitle: "Archivar Suscripción",
    archiveConfirmMessage:
      '"%{name}" tiene pagos registrados en su libro contable. Se moverá a Archivadas para preservar su historial y detener futuros recordatorios. Puede restaurarla en cualquier momento.',
    restoreConfirmTitle: "Restaurar Suscripción",
    restoreConfirmMessage:
      '¿Deseas restaurar "%{name}"? Se reactivarán la cuenta regresiva de renovación y su programación recurrente.',
  },
  versionHistory: {
    heading: "Historial de versiones",
    continue: "Continuar",
    dismissAccessibility: "Cerrar historial de versiones",
    versionLabel: "Versión %{version}",
    empty: "Aún no hay notas de la versión para esta actualización.",
    categories: {
      new: "Nuevo:",
      improve: "Mejoras:",
      fix: "Correcciones:",
      feature: "Función nueva",
      update: "Actualización",
      accounts: "Cuentas",
      transactions: "Transacciones",
      calendar: "Calendario",
      budgets: "Presupuestos",
      scheduledTransactions: "Transacciones programadas",
      creditCards: "Tarjetas de crédito",
      goals: "Metas",
      reports: "Informes y análisis",
      security: "Privacidad y seguridad",
      backup: "Copia de seguridad y sincronización",
      general: "General",
    },
    v180: {
      date: "18 de noviembre de 2026",
      newItem1:
        "Exporta todas las cuentas, saldos actuales y resúmenes de bolsillos a una hoja de cálculo CSV limpia.",
      newItem2:
        "Importa cuentas existentes desde una hoja de cálculo durante la configuración inicial.",
      newItem3:
        "Crea tipos de cuenta personalizados al instante mientras vinculas cuentas en la importación.",
      newItem4:
        "Elige entre más de 150 monedas oficiales del mundo con símbolos y decimales correctos.",
      newItem5:
        "Importa tarjetas de crédito y sus transacciones asignando o ingresando límites de crédito y fechas de facturación.",
      newItem6:
        "Avisarte antes de sobrescribir datos más recientes de Quick Sync de otro dispositivo, con etiquetas personalizadas por dispositivo.",
      improveItem1:
        "Busca y filtra monedas al instante durante la configuración inicial.",
      improveItem2:
        "Aclara las etiquetas de tipos de cuenta para organizar tus finanzas con mayor facilidad.",
      improveItem3:
        "Destacar la exportación CSV y el colapso de grupos en la guía de cuentas.",
      improveItem4:
        "Acelera el inicio de la app y la carga en Inicio, Cuentas, Transacciones, Calendario y Búsqueda.",
      improveItem5:
        "Mejora la velocidad al desplazarse, filtrar y escribir con historiales grandes y vistas previas de presupuesto.",
      improveItem6:
        "Personaliza las sugerencias de Chat con Kai usando tus cuentas reales para gastos, ingresos y transferencias.",
      improveItem7:
        "Muestra claramente el límite de cuentas del plan gratuito con opción para desbloquear Pro al importar.",
      improveItem8:
        "Destaca las filas de transacciones en la guía para mostrar acciones rápidas al deslizar a la izquierda, como Duplicar o Eliminar.",
      fixItem1:
        "Se corrigió la navegación de importación inicial para poder volver a las opciones sin quedarse atascado.",
      fixItem2:
        "Se fijó el cuadro de búsqueda de monedas en la parte superior con un indicador para desplazarse hacia abajo.",
      fixItem3:
        "Se eliminaron los retrasos al abrir el formulario de transacciones con un cargador esqueleto instantáneo y botón de cierre receptivo.",
      fixItem4:
        "Corrige actualizaciones innecesarias de widgets y retrasos al volver a la app para responder al instante.",
      fixItem5:
        "Corrige las transacciones que no se actualizaban al instante al registrarlas mediante entrada rápida.",
      fixItem6:
        "Mantiene intactos tus mensajes y borradores de Chat con Kai al editar una transacción o volver a abrir el chat.",
      fixItem7:
        "Renombra Fecha del saldo a Fecha de apertura y corrige el espaciado de tarjetas en el Paso 1 de importación.",
      fixItem8:
        "Mejora la estabilidad de memoria y evita cierres inesperados al restablecer datos tras registrar muchas transacciones.",
      fixItem9:
        "Evita saltos de botones al cambiar de pantalla y oculta los anuncios mientras el teclado está abierto.",
      fixItem10:
        "Corrige el objetivo desactualizado del widget de presupuesto al cambiar el objetivo de un mes específico.",
      fixItem11:
        "Mejorar la carga del panel, las suscripciones y las exportaciones CSV; corregir totales al seleccionar muchas categorías.",
      fixItem12:
        "Corrige los pagos programados de suscripciones que aumentaban el saldo en lugar de reducirlo.",
    },
    v170: {
      date: "18 de noviembre de 2026",
      newItem1:
        "Controle suscripciones y facturas recurrentes con cuentas regresivas de renovación, periodos de prueba y gasto mensual.",
      newItem2:
        "Vincule suscripciones directamente a transacciones programadas y apartados para un seguimiento automático.",
      newItem3:
        "Aprenda a administrar sus suscripciones con una guía interactiva paso a paso.",
      improveItem1:
        "Vea su saldo más reciente y el historial de transacciones en la parte superior de los detalles de la cuenta.",
      improveItem2:
        "Muestre cifras completas y totales financieros directamente dentro de los informes de Patrimonio Neto.",
      improveItem3:
        "Agregue botones de ayuda rápida y ventanas de orientación a las tarjetas de copia de seguridad de Google Drive.",
      improveItem4:
        "Excluya las suscripciones del límite de transacciones programadas en la versión gratuita.",
      improveItem5:
        "Muestre los mensajes del desarrollador únicamente después de registrar transacciones regulares.",
      improveItem6:
        "Mejore los recorridos interactivos con estilos consistentes y tarjetas estables en todas las pantallas.",
      improveItem7:
        "Explore pantallas y formularios a su propio ritmo con botones de guía en lugar de ventanas emergentes inesperadas.",
      fixItem1:
        "Solucione errores de base de datos y sincronización de Google Drive al cambiar de cuenta conectada.",
      fixItem2:
        "Muestre un estado de sincronización preciso verificado directamente contra los archivos en Google Drive.",
      fixItem3:
        "Corrija la renderización de modales ocultos para mantener transiciones y navegación rápidas y fluidas.",
      fixItem4:
        "Ajuste la posición de las notificaciones flotantes para evitar tapar los botones de navegación.",
    },
    v162: {
      date: "16 de noviembre de 2026",
      improveItem1:
        "Simplificar la pantalla de configuración de privacidad eliminando texto descriptivo redundante.",
      improveItem2:
        "Agregar cientos de citas inspiradoras centradas en el flujo de caja, la liquidez y la motivación financiera diaria.",
      fixItem1:
        "Solucionar un problema por el cual restablecer todos los datos podía fallar en cuentas con datos existentes.",
      fixItem2:
        "Corregir los botones de acción de duplicar y eliminar que se asomaban detrás de las tarjetas de transacciones.",
    },
    v161: {
      date: "15 de noviembre de 2026",
      fixItem1:
        "Solucionar un problema por el cual la aplicación podía cerrarse inesperadamente al abrirse tras una instalación nueva.",
    },
    v160: {
      date: "15 de noviembre de 2026",
      newItem1:
        "Añade controles de análisis anónimos e informes de fallos para mantener Kaizen rápido y fiable.",
      improveItem1:
        "Mejora la estabilidad de la aplicación con detección técnica de errores y supervisión del rendimiento.",
    },
    v151: {
      date: "15 de noviembre de 2026",
      improveItem1:
        "Mejora el diseño de las pantallas y la fluidez del desplazamiento en Presupuestos, Categorías, Calendario y Metas.",
    },
    v150: {
      date: "10 de noviembre de 2026",
      newItem1:
        "Importa cuentas e historial de transacciones desde archivos CSV con asignación guiada de cuentas y categorías.",
      newItem2:
        "Revisa saldos, detecta duplicados y crea una copia de seguridad antes de aplicar los datos CSV importados.",
      newItem3:
        "Descarga plantillas CSV de muestra directamente a tu dispositivo para formatear datos fácilmente.",
      newItem4:
        "Añade publicación anticipada para registrar transacciones programadas antes de tiempo y avanzar al siguiente ciclo.",
      newItem5:
        "Añade recorridos interactivos para Tarjetas de Crédito e Informes para explorar ciclos de facturación y gráficos.",
      improveItem1:
        "Amplía el Patrimonio Neto con un inspector de pantalla completa, vistas de 7 días y anuales, y filtros por año.",
      improveItem2:
        "Mejora los recorridos guiados con botones de alto contraste, opción de Omitir clara y secuencia de pasos fluida.",
      improveItem3:
        "Simplifica el registro de transacciones con un selector unificado de fecha y hora, y opciones de transferencia claras.",
      improveItem4:
        "Mejora los filtros de transacciones con desplegable de etiquetas múltiple y botón de Borrar Todo al frente.",
      improveItem5:
        "Añade ordenación con un toque y carga esqueleto, botón para volver arriba y tarjetas redondeadas al deslizar.",
      improveItem6:
        "Mejora Tarjetas de Crédito con filtros por fecha de corte, revisión de actividad y ajustes organizados.",
      improveItem7:
        "Abre los detalles de cuenta desde las tarjetas del panel y mantén visibles los saldos al editar en modo privado.",
      improveItem8:
        "Muestra notificaciones de ciclo y mantén visibles los importes al editar transacciones programadas en modo privado.",
      improveItem9:
        "Optimiza el botón de privacidad de la barra superior con un estado de carga interactivo.",
      improveItem10:
        "Simplifica los menús de Ajustes, estandariza los diálogos de confirmación y confirma el restablecimiento escribiendo RESET.",
      improveItem11:
        "Alterna vistas expandidas y contraídas de grupos de cuentas y define tu preferencia predeterminada en Ajustes.",
      improveItem12:
        "Crea colores hexadecimales personalizados en Theme Studio con muestras armonizadas en todas las pantallas.",
      improveItem13:
        "Optimiza la conexión con Google Drive con un chip para desconectar, marcador esqueleto y avisos de copia.",
      improveItem14:
        "Añade botones de flecha horizontales, indicadores flotantes de desplazamiento y transiciones en interruptores.",
      improveItem15:
        "Limpia el divisor de búsqueda de la barra lateral en una línea plana con indicador animado de pantalla activa.",
      improveItem16:
        "Estandariza los iconos de ayuda e información en las pantallas y muestra insignias de conteo en presupuestos.",
      improveItem17:
        "Coloca el campo de notas debajo del título de la meta y solicita confirmación al salir con cambios sin guardar.",
      improveItem18:
        "Organiza el diseño de SQLite Monitor y muestra un modal de progreso mientras se optimiza la base de datos.",
      fixItem1:
        "Garantiza que el modo privado oculte correctamente saldos, uso de tarjetas de crédito, metas y cifras de informes.",
      fixItem2:
        "Mantén visibles los importes y detalles al revisar estados de cuenta de tarjeta de crédito incluso en modo privado.",
      fixItem3:
        "Corrige las superposiciones de recorridos para que no se superpongan botones ni se active la guía incorrecta.",
      fixItem4:
        "Evita que el bloqueo de la app se active al seleccionar fotos o compartir archivos, y protege el historial de versiones.",
      fixItem5:
        "Optimiza las transiciones de navegación y elimina bloqueos al cambiar de pestañas, fechas, idiomas y temas.",
      fixItem6:
        "Resuelve el cierre inesperado al abrir Informes y asegura que los formularios modales se abran de inmediato.",
      fixItem7:
        "Evita errores de grupo restringiendo cambios en transferencias y corrige los accesos rápidos de Mayor Gasto.",
      fixItem8:
        "Mantén los campos de nombre de color y código hexadecimal visibles sobre el teclado virtual.",
      fixItem9:
        "Corrige la selección de mes en el gráfico de patrimonio neto y colorea según cambios positivos o negativos.",
      fixItem10:
        "Corrige el cambio de cuenta en Google Drive para revincular copias y aclara las pautas de seguridad sin conexión.",
      fixItem11:
        "Corrige las animaciones de los interruptores y alinea los controles en el panel y en ajustes.",
      fixItem12:
        "Corrige espaciados, bordes y márgenes en tarjetas de gráficos, notas de desarrollador y formularios de divisas.",
    },
    v140: {
      date: "5 de noviembre de 2026",
      newItem1:
        "Agita tu dispositivo para abrir rápidamente el Chat con Kai o el registro, con atajos configurables.",
      newItem2:
        "Alterna montos positivos o negativos en transacciones programadas para registrar reembolsos y ajustes.",
      newItem3:
        "Evita la pérdida accidental de datos con una confirmación al salir de formularios con cambios sin guardar.",
      newItem4:
        "Oculta al instante los saldos de cuentas en toda la app con un toque en el botón de modo sigilo.",
      newItem5:
        "Personaliza la vibración táctil y sonidos al registrar gastos y pulsar teclas numéricas.",
      newItem6:
        "Duplica o elimina transacciones rápidamente deslizando hacia la izquierda en cualquier fila para ver las opciones.",
      improveItem1:
        "Personaliza la frase diaria del panel con colores de fondo y texto personalizados o restaura los predeterminados.",
      improveItem2:
        "Coloca la paleta de colores de notas justo encima del título para una visibilidad y selección más fácil.",
      improveItem3:
        "Mantén el saludo y la fecha siempre visibles en el panel mientras ajustas libremente las demás tarjetas.",
      improveItem4:
        "Simplifica la creación de bolsillos eliminando el campo innecesario de monto objetivo.",
      improveItem5:
        "Muestra píldoras de fecha rápida (Hoy, Ayer, Calendario) o el selector clásico en el formulario de transacciones.",
      improveItem6:
        "Reorganiza Ajustes en secciones limpias e intuitivas para una navegación más rápida.",
      improveItem7:
        "Muestra estados vacíos útiles con botones de acción directa en metas de ahorro y registros.",
      improveItem8:
        "Accede directamente a los registros coincidentes y filtros precompletados al tocar los resultados de búsqueda.",
      fixItem1:
        "Corrige los íconos del botón flotante y el texto del panel que se volvían ilegibles al usar colores personalizados.",
      fixItem2:
        "Corrige que los botones inferiores de la barra lateral en tabletas queden parcialmente tapados con la navegación de tres botones.",
      fixItem3:
        "Corregir las traducciones faltantes en español y filipino en las transacciones recientes del panel.",
      fixItem4:
        "Asegura que el modo sigilo oculte por completo subtotales de transacciones, balance general y gráficos.",
      fixItem5:
        "Corrige que el gesto de deslizar para refrescar no responda en la lista de transacciones.",
    },
    v130: {
      date: "2 de noviembre de 2026",
      newItem1:
        "Crea tus propias combinaciones de colores en el nuevo Estudio de Tema Personalizado.",
      newItem2:
        "Personaliza el diseño de tu pantalla de inicio con nuevas tarjetas de Flujo de Caja, Cuentas y Gastos.",
      newItem3:
        "Añade una tarjeta de Acciones Rápidas a tu inicio y ajusta tus colores con el selector visual de tonos.",
      newItem4:
        "Recibe avisos dentro de la aplicación para descargar e instalar fácilmente nuevas actualizaciones desde Google Play.",
      improveItem1:
        "Añade nuevos temas claros y oscuros con color y sincroniza tu tema elegido entre dispositivos.",
      improveItem2:
        "Muestra totales netos diarios y filtros activos en la pantalla de Transacciones.",
      improveItem3:
        "Abre directamente las transacciones filtradas desde las tarjetas del Panel, Presupuestos y Metas.",
      improveItem4:
        "Muestra guías claras de dónde se aplica cada color y selecciona desde tus colores hexadecimales guardados.",
      improveItem5:
        "Unifica las muestras de color en el Estudio de temas y ajustes con una sola paleta.",
      improveItem6:
        "Mejora los colores de los iconos en los ajustes para distinguir acciones principales y funciones especiales.",
      improveItem7:
        "Mejora las pantallas de configuración de moneda con ayuda interactiva y listas más limpias.",
      fixItem1:
        "Corrige insignias superpuestas y textos cortados en el menú de navegación y tarjetas.",
      fixItem2:
        "Corrige la estabilidad al iniciar la aplicación y cargar pantallas.",
      fixItem3:
        "Se corrigió que las Acciones Rápidas en Inicio abrieran Gasto en lugar de Ingreso o Transferencia.",
      fixItem4:
        "Evita el desplazamiento de pantalla mientras se prepara o muestra la guía introductoria.",
      fixItem5:
        "Corrige un problema que impedía a usuarios existentes crear o guardar Grupos de Fondos.",
      fixItem6:
        "Corrige que los colores blancos y neutros muestren tonos rojos en el Estudio de temas.",
      fixItem7:
        "Corrige botones y listas de selección que quedaban cortados detrás de la barra de navegación del teléfono.",
    },
    v121: {
      date: "28 de octubre de 2026",
      newItem1:
        "Elige entre el modo Revisar Primero o Guardado Automático en el Chat con Kai.",
      improveItem1:
        "Consulta la versión de la app y el estado de tu plan en los ajustes.",
      improveItem2:
        "Simplifica los formularios de cuentas y transacciones con un diseño más limpio y minimalista.",
      improveItem3:
        "Simplifica los ajustes, categorías y tarjetas del panel para un diseño más limpio y sin distracciones.",
      improveItem4:
        "Simplifique la Búsqueda Rápida, formularios y pantallas de seguridad y copias para una experiencia minimalista.",
      fixItem1:
        "Conservar los signos positivo o negativo al registrar reembolsos de gastos o deducciones de ingresos.",
      fixItem2:
        "Actualiza de inmediato la tarjeta borrador en el chat tras editar y guardar en el formulario.",
      fixItem3:
        "Predeterminar las cuentas de pasivo con signo negativo y las de activo con signo positivo cuando el saldo inicial sea cero.",
    },
    v120: {
      date: "27 de octubre de 2026",
      newItem1:
        "Habla con Kai para registrar gastos, transacciones y hacer preguntas financieras rápidamente.",
      newItem2:
        "Consulta tus saldos y finanzas directamente desde la pantalla de inicio de tu teléfono.",
      newItem3:
        "Organiza y personaliza tus comercios y beneficiarios frecuentes en un solo lugar.",
      improveItem1:
        "Enseña a Kai tus palabras clave favoritas y elige categorías directamente en la conversación.",
      improveItem2:
        "Accede directamente a transferencias, informes y chat con IA desde la Búsqueda rápida.",
      improveItem3:
        'Toca "Omitir por ahora" en las pantallas de celebración de metas y presupuestos para volver más rápido al panel.',
      fixItem1:
        "Disfruta de un desplazamiento más rápido y fluido al revisar tu historial de transacciones.",
      fixItem2:
        "Se corrigieron los textos de botones y mensajes de saludo en inglés, español y filipino.",
      fixItem3:
        "Usa tu cuenta predeterminada de gastos o ingresos en el Chat cuando no se mencione ninguna cuenta.",
      fixItem4:
        "Montos correctos en el Chat para yenes japoneses, won coreanos y monedas sin decimales.",
      fixItem5:
        "Permitir cambiar la moneda del objetivo de ahorro y vincular solo cuentas coincidentes.",
    },
    v111: {
      date: "26 de octubre de 2026",
      quickActionsItem1:
        "Muestra los límites del plan gratuito al usar los botones de acción rápida del panel.",
    },
    v110: {
      date: "25 de octubre de 2026",
      searchItem1:
        "Añadir Búsqueda Rápida para encontrar y acceder fácilmente a pantallas, ajustes y acciones.",
      updateItem1:
        "Cambia Novedades a Historial de versiones y muestra todas las actualizaciones anteriores en una lista.",
    },
    v100: {
      date: "24 de octubre de 2026",
      title: "Te damos la bienvenida a Kaizen Finance",
      accountsItem1:
        "Controla efectivo, cuentas bancarias, tarjetas y ahorros con saldos actualizados.",
      accountsItem2:
        "Transfiere dinero entre tus cuentas con actualización automática de saldos.",
      transactionsItem1:
        "Registra ingresos y gastos rápidamente con categorías, notas y campos personalizados.",
      transactionsItem2:
        "Adjunta fotos de recibos y filtra transacciones por fecha o cuenta.",
      calendarItem1:
        "Visualiza tus gastos diarios y próximos pagos en un calendario intuitivo.",
      calendarItem2: "Se corrigieron errores al seleccionar fechas.",
      budgetsItem1:
        "Define límites de gasto mensuales por categoría para mantener tus finanzas bajo control.",
      budgetsItem2:
        "Recibe barras de progreso visuales y advertencias antes de exceder tu presupuesto.",
      scheduledItem1:
        "Configura facturas recurrentes, suscripciones e ingresos con recordatorios de fecha de vencimiento.",
      creditCardsItem1:
        "Controla ciclos de facturación, fechas límite de pago, límites de crédito y uso.",
      goalsItem1:
        "Establece metas de ahorro y monitorea tu progreso a lo largo del tiempo.",
      reportsItem1:
        "Consulta gráficos claros y resúmenes visuales de tus hábitos de gasto y patrimonio neto.",
      securityItem1:
        "100% offline-first: todos tus datos financieros permanecen privados en tu dispositivo.",
      securityItem2: "Bloquea la aplicación con huella digital, Face ID o PIN.",
      backupItem1:
        "Exporta e importa archivos de respaldo de forma segura o sincroniza con Google Drive.",
    },
  },
  developerMessage: {
    badge: "NOTA Y MISIÓN DEL DESARROLLADOR",
    title: "Una carta del desarrollador",
    subtitle: "El corazón y propósito detrás de esta aplicación",
    missionTitle: "La misión: Educación financiera para todos",
    missionBody:
      "Al crear esta aplicación, mi objetivo fundamental fue claro: ayudar a todas las personas a alcanzar la educación financiera. La libertad económica no requiere fórmulas complejas; comienza aquí, aprendiendo a monitorear conscientemente tu flujo de dinero. Saber de dónde viene y a dónde va cada centavo es la base de la tranquilidad.",
    kaizenTitle: "El poder de los pequeños pasos",
    kaizenBody:
      "En japonés, 'Kaizen' (改善) significa mejora continua. No necesitas cambiar todo de la noche a la mañana. Dedicar un par de minutos al día a registrar tus gastos genera un hábito que transformará tu futuro.",
    logoTitle: "La historia detrás de nuestros colores",
    logoBody:
      "Cada color de nuestro logotipo refleja el camino hacia la tranquilidad financiera:\n\n• Rojo (Empezar desde cero): La línea de salida. Ya sea enfrentando deudas, viviendo al día o comenzando desde la nada, el rojo representa el punto de partida honesto de todo viaje.\n\n• Blanco (Claridad y comprensión): El puente de la consciencia. Monitorear tu flujo de dinero trae luz a la oscuridad, reemplazando la ansiedad por una visión clara de tus hábitos diarios.\n\n• Verde (Educación financiera y libertad): Prosperar en verde. Ir más allá de la supervivencia hacia una sólida educación financiera, independencia y confianza en tu futuro.",
    supportTitle: "Desarrollo independiente y privado",
    supportBody:
      "Desarrollo Kaizen Finance de forma independiente, respetando tu privacidad y funcionando sin conexión, sin vender tus datos. Si la aplicación te resulta útil, adquirir Kaizen Pro apoya directamente mi trabajo para seguir mejorándola.",
    feedbackTitle: "Tu opinión cuenta",
    feedbackBody:
      "Esta herramienta está hecha para ti. Si tienes sugerencias, comentarios o ideas de nuevas funciones, no dudes en escribirme. Me encantará leerte.",
    signaturePre: "Deseándote el mayor de los éxitos,",
    signatureName: "John Paul C. Arellano",
    actionBegin: "Comencemos",
    actionFeedback: "Enviar comentarios",
    actionSupport: "Apoyar con Pro",
  },
  supportDevelopment: {
    title: "Apoyar el Desarrollo",
    subtitle: "Ayuda a Kaizen Finance a crecer y llegar a más personas",
    badge: "APOYAR A KAIZEN",
    spreadSectionTitle: "DIFUNDE LA VOZ",
    directSectionTitle: "APOYO DIRECTO",
    feedbackSectionTitle: "PONTE EN CONTACTO",
    heroDescription:
      "Kaizen Finance se desarrolla de forma independiente como una app privada y sin conexión. Tu apoyo mantiene las actualizaciones constantes y nos ayuda a seguir sin anuncios ni rastreo.",
    proActiveBadge: "COLABORADOR PRO ACTIVO",
    proActiveSubtitle:
      "¡Gracias por apoyar a Kaizen! Todas las funciones Pro están desbloqueadas.",
    rateTitle: "Valorar en Google Play",
    rateSubtitle:
      "Deja una reseña de 5 estrellas para apoyar a un desarrollador independiente",
    rateAction: "Valorar Kaizen",
    shareTitle: "Compartir con Amigos",
    shareSubtitle:
      "Ayuda a otros a controlar sus finanzas sin conexión y de forma privada",
    shareAction: "Compartir App",
    shareMessage:
      "¡Estoy usando Kaizen Finance para controlar mis ingresos, gastos y bolsillos sin conexión y de forma privada! Pruébalo:",
    feedbackTitle: "Enviar Comentarios y Sugerencias",
    feedbackSubtitle:
      "Cuéntanos qué te gustaría ver a continuación o reporta problemas",
    feedbackAction: "Enviar Comentarios",
    proTitle: "Actualizar a Kaizen Pro",
    proSubtitle:
      "Desbloquea bolsillos ilimitados, copia de seguridad en la nube y todas las funciones",
    proAction: "Ver Opciones Pro",
  },
  inAppReview: {
    badge: "HITO ALCANZADO",
    title: "¡10 Transacciones Registradas! 🎉",
    description:
      "¡Estás construyendo hábitos financieros constantes! Si Kaizen te está ayudando a llevar el control de tu dinero, una breve valoración en Google Play significa mucho para un desarrollador independiente.",
    rateAction: "Valorar Kaizen ⭐",
    maybeLaterAction: "Quizás Más Tarde",
    dontAskAgain: "No volver a preguntar",
  },
  onboarding: {
    welcomeTitle: "Bienvenido a Kaizen Finance",
    welcomeDescription:
      "Un lugar tranquilo para registrar entradas, salidas y lo que te queda.",
    welcomePoint1: "Registra gastos e ingresos con unos toques",
    welcomePoint2: "Mira cuánto tienes y cuánto gastaste este mes",
    welcomePoint3:
      "Tus datos están en este dispositivo y funcionan sin conexión",
    getStarted: "Empezar",
    restoreBackup: "Restaurar una copia de seguridad",
    seeExample: "Ver un espacio de ejemplo",
    setupMyself: "Configurarlo yo mismo",
    allSetupOptions: "Ver todas las opciones de onboarding",
    backToSample: "Volver al ejemplo",
    backToSetupChoices: "Volver a las opciones de setup",
    nicknameTitle: "¿Cómo deberíamos llamarte?",
    nicknameDescription:
      "Personalizaremos tu espacio y tu panel financiero diario.",
    nicknameLabel: "TU APODO",
    nicknamePlaceholder: "p. ej. Alex, Sam, Jordan",
    nicknameHint: "Puedes cambiar tu apodo en cualquier momento en Ajustes.",
    languageTitle: "Elige tu idioma",
    languageDescription: "Puedes cambiarlo cuando quieras en Ajustes.",
    languageTitleAssisted: "¡Mucho gusto, %{name}!",
    languageDescriptionAssisted:
      "¿Qué idioma prefieres para tu espacio de trabajo?",
    currencyTitle: "¿Qué moneda usas?",
    currencyDescription: "La usaremos para tu primera cuenta y los importes.",
    currencyTitleAssisted: "¿Qué moneda usas, %{name}?",
    currencyDescriptionAssisted:
      "La usaremos para mostrar tus saldos, informes y cuentas.",
    currencyHint:
      "¿No encuentras tu moneda? Puedes agregarla más tarde en Ajustes.",
    accountTitle: "Tu primera cuenta",
    accountDescription: "¿Dónde sueles guardar el dinero que gastas?",
    accountTitleAssisted: "Configuremos tu primera cuenta, %{name}",
    accountDescriptionAssisted:
      "¿Dónde sueles guardar el dinero que gastas o ahorras?",
    accountTypeLabel: "TIPO DE CUENTA",
    accountTemplateCash: "Efectivo",
    accountTemplateBank: "Banco",
    accountTemplateEwallet: "Monedero digital",
    accountTemplateSavings: "Ahorros",
    accountNameLabel: "NOMBRE DE LA CUENTA",
    accountNamePlaceholder: "p. ej. Cartera, BDO, GCash",
    openingBalanceLabel: "¿CUÁNTO TIENE AHORA?",
    openingBalanceHint: "Opcional. Puedes cambiarlo más tarde.",
    notificationsTitle: "Mantén el ritmo",
    notificationsTitleAssisted: "¡Mantén la constancia, %{name}!",
    notificationsDescription:
      "Activa el recordatorio diario para tener el control de tus gastos.",
    notificationsDescriptionAssisted:
      "Activa el recordatorio diario para crear el hábito de registrar tus gastos.",
    notificationsPermissionTitle: "Notificaciones push",
    notificationsPermissionDesc:
      "Recibe recordatorios, alertas y novedades importantes.",
    dailyReminderTitle: "Recordatorio diario",
    dailyReminderDesc:
      "Recibe un aviso amable cada noche para registrar tus gastos (8:00 PM).",
    notificationsTip:
      "Puedes ajustar la hora del recordatorio o tus preferencias en cualquier momento en Ajustes.",
    readyTitle: "Ya estás listo",
    readyDescription: "Toca + en Inicio para registrar tu primer gasto.",
    readyTitleAssisted: "¡Todo listo, %{name}!",
    readyDescriptionAssisted:
      "Tu espacio de trabajo está preparado. Demos el primer paso hacia la claridad financiera.",
    readyNickname: "Apodo: %{name}",
    readyCurrency: "Moneda: %{currency}",
    readyAccount: "Cuenta: %{name}",
    readyAccountRecommended:
      "Cuentas: Paquete recomendado (Efectivo, Banco, Ahorros, Billetera)",
    readyAccountManual: "Cuentas: Empezar desde cero (sin cuentas iniciales)",
    readyAccountImport: "Cuentas: Importar cuentas desde CSV",
    readyAccountImported: "Cuentas: %{count} cuentas importadas desde CSV",
    moreItemsBelow: "Más elementos abajo",
    readyDailyReminder: "Recordatorio diario: Activado (8:00 PM)",
    readyTourTipTitle: "Recorridos interactivos cuando los necesites",
    readyTourTipMessage:
      "Cuando quieras una guía rápida en cualquier pantalla o formulario, toca el botón de destellos (✨) en la parte superior.",
    finishSetup: "Ir a Inicio",
    continue: "Continuar",
    currencySearchPlaceholder: "Buscar monedas",
    currencyNoResults: 'No se encontraron monedas para "%{query}"',
    accountSetupChoiceTitle: "¿Cómo te gustaría configurar tus cuentas?",
    accountSetupChoiceTitleAssisted:
      "¿Cómo te gustaría configurar tus cuentas, %{name}?",
    accountSetupChoiceDescription:
      "Elige si deseas crear tu primera cuenta, usar ajustes iniciales recomendados o empezar desde cero.",
    accountSetupChoiceDescriptionAssisted:
      "Elige si deseas crear tu cuenta principal, usar ajustes recomendados o empezar desde cero.",
    accountChoiceSingleTitle: "Crear mi primera cuenta",
    accountChoiceSingleDesc:
      "Configura tu cuenta principal con nombre, tipo y saldo inicial personalizados.",
    accountChoiceRecommendedTitle: "Usar cuentas recomendadas",
    accountChoiceRecommendedDesc:
      "Cuentas listas para usar (Efectivo, Banco, Ahorros, Billetera) y categorías completas.",
    accountChoiceRecommendedBadge: "Recomendado",
    accountChoiceManualTitle: "Empezar desde cero",
    accountChoiceManualDesc:
      "Comienza con un espacio vacío. Añadirás tus cuentas y categorías manualmente.",
    accountChoiceImportTitle: "Importar desde hoja de cálculo",
    accountChoiceImportDesc:
      "Para usuarios que se cambian desde otra app con un CSV de cuentas existente. También puedes importar en cualquier momento más tarde en Ajustes.",
    fullSetupTitle: "Configura tu espacio",
    fullSetupDescription: "Elige cuánta estructura quieres el primer día.",
    manualSetupTitle: "Empezar desde cero",
    manualSetupDescription:
      "Crea tipos de cuenta, cuentas y categorías por tu cuenta.",
    recommendedSetupTitle: "Usar configuración recomendada",
    recommendedSetupDescription:
      "Cuentas y categorías listas para registrar rápido.",
    recommendedBadge: "Recomendado",
  },
  transactionForm: {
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
  },
  dashboard: {
    greetingMorning: "Buenos días, %{name}",
    greetingAfternoon: "Buenas tardes, %{name}",
    greetingEvening: "Buenas noches, %{name}",
    greetingNight: "Buenas noches, %{name}",
    greetingMorningGeneric: "Buenos días",
    greetingAfternoonGeneric: "Buenas tardes",
    greetingEveningGeneric: "Buenas noches",
    greetingNightGeneric: "Buenas noches",
    quoteShuffle: "Nueva frase",
    dailyInspiration: "Inspiración Diaria",
    displayModeAccessibility: "Elegir estilo del panel",
    displayModeTitle: "Vista del panel",
    displayModeSimple: "Simple",
    displayModeSimpleDescription:
      "Etiquetas amigables como “Dinero que tienes” y “Gastado este mes.” Los importes siguen siendo patrimonio neto y gasto mensual.",
    displayModeDetailed: "Detallada",
    displayModeDetailedDescription:
      "Etiquetas financieras estándar con patrimonio neto, activos totales y pasivos.",
    moneyYouHave: "Dinero que tienes",
    spentThisMonth: "Gastado este mes",
    firstExpenseHint: "Toca + para registrar tu primer gasto.",
    dismissHint: "Cerrar",
    promptQuickPresetsTitle: "¿Reutilizar gastos habituales?",
    promptQuickPresetsMessage:
      "Activa el nombre y los ajustes rápidos para rellenar el formulario más rápido.",
    promptQuickPresetsAction: "Activar",
    promptTransfersTitle: "¿Mover dinero entre cuentas?",
    promptTransfersMessage:
      "Puedes registrar transferencias entre cuentas desde el formulario.",
    promptCreditCardsTitle: "¿Usas tarjeta de crédito?",
    promptCreditCardsMessage:
      "Activa tarjetas y plazos para compras con tarjeta.",
    promptCreditCardsAction: "Activar",
    promptDismiss: "Ahora no",
    walkthroughIntroBadge: "¿Primera vez aquí?",
    walkthroughIntroTitle: "¡Te damos la bienvenida a tu Panel!",
    walkthroughIntroSubtitle: "Tu centro de control financiero",
    walkthroughIntroMessage:
      "Aquí puedes ver tu patrimonio neto total, monitorear gastos mensuales y gestionar transacciones. También puedes tocar el botón de destellos (✨) en la parte superior en cualquier momento para un recorrido guiado.",
    walkthroughIntroStart: "Iniciar recorrido",
    walkthroughIntroSkip: "Explorar por mi cuenta",
    walkthroughChip: "Guía",
    walkthroughSkip: "Omitir",
    walkthroughNext: "Siguiente",
    walkthroughBack: "Atrás",
    walkthroughStartTx: "Toca + para empezar",
    walkthroughStepCount: "Paso %{current} de %{total}",
    stepGreetingTitle: "Saludo e Inspiración Diaria",
    stepGreetingDesc:
      "Comienza tu día con un saludo personalizado y consejos financieros. Toca el icono de aleatorio para ver una nueva frase.",
    stepNetWorthTitle: "Patrimonio neto",
    stepNetWorthDesc:
      "Esta tarjeta te muestra un resumen financiero completo: calcula tu patrimonio neto total (activos menos pasivos) y el historial de balance.",
    stepCollapseTitle: "Plegar gráfico",
    stepCollapseDesc:
      "Toca este icono para plegar o desplegar el gráfico de patrimonio neto y ahorrar espacio.",
    stepSettingsTitle: "Configuración de vista",
    stepSettingsDesc:
      "Personaliza el estilo de tu panel. Toca Siguiente para ver cómo cambiar entre las vistas Simple y Detallada.",
    stepSettingsModalTitle: "Opciones de visualización",
    stepSettingsModalDesc:
      "En el modo Simple, verás etiquetas claras sobre dinero y gasto. En el modo Detallado, activos y pasivos completos. ¡Cambia cuando quieras!",
    stepQuickActionsTitle: "Acciones Rápidas",
    stepQuickActionsDesc:
      "Registra un gasto, ingreso, transferencia entre cuentas o consulta con Kai en un solo toque.",
    stepCashflowTitle: "Flujo Mensual",
    stepCashflowDesc:
      "Monitorea tus ingresos frente a gastos del mes y revisa tu porcentaje de ahorro de un vistazo.",
    stepAccountsTitle: "Resumen de Cuentas",
    stepAccountsDesc:
      "Revisa tus cuentas activas y saldos en tiempo real. Toca Ver todas para gestionar tus cuentas.",
    stepTopCategoriesTitle: "Categorías Principales de Gasto",
    stepTopCategoriesDesc:
      "Observa en qué gastas tu dinero con barras de progreso por categoría. Toca cualquier categoría para ver sus transacciones.",
    stepRecentTxTitle: "Transacciones recientes",
    stepRecentTxDesc:
      "Tus gastos, ingresos y transferencias más recientes aparecen aquí. Toca cualquiera para ver detalles o editar.",
    stepFabTitle: "Registra tu primera transacción",
    stepFabDesc:
      "¡Toca el botón (+) aquí para añadir tu primera transacción y empezar a controlar tu dinero!",
    congratulationsTitle: "🎉 ¡Felicitaciones!",
    congratulationsSubtitle: "¡Primera transacción registrada!",
    congratulationsMessage:
      "Has dado el primer paso para dominar tus finanzas. Cada registro te acerca más a tus objetivos.",
    congratulationsButton: "Explorar panel",
    deleteTransactionTitle: "¿Eliminar transacción?",
    deleteTransactionMessage:
      "Este registro se moverá a la Papelera. Puedes restaurarlo más tarde.",
    deleteTransactionError: "Error al eliminar la transacción. Por favor, inténtalo de nuevo.",
    customizeHome: "Personalizar Inicio",
    customizeModalTitle: "Personalizar Pantalla de Inicio",
    customizeModalSubtitle:
      "Elige qué tarjetas aparecen en tu panel y ordénalas a tu gusto.",
    quickPresetsLabel: "Diseños Rápidos en 1 Toque",
    sectionsOrderLabel: "Tarjetas y Orden del Panel",
    resetLayout: "Restablecer",
    presetCashflowFocus: "Enfoque en Flujo de Caja",
    presetCashflowFocusDesc:
      "Prioriza ingresos mensuales, gastos y categorías principales.",
    presetWealthOverview: "Patrimonio y Saldos",
    presetWealthOverviewDesc:
      "Destaca patrimonio neto, saldos de cuentas y flujo de caja.",
    presetCompleteView: "Vista Completa",
    presetCompleteViewDesc:
      "Muestra las 6 tarjetas financieras en tu pantalla de inicio.",
    presetMinimalist: "Minimalista",
    presetMinimalistDesc:
      "Saludo compacto, flujo de caja mensual y transacciones recientes.",
    widgetGreetingTitle: "Saludo y Fecha",
    alwaysActive: "Siempre activo",
    widgetGreetingDesc:
      "Encabezado de bienvenida y frase de inspiración diaria opcional.",
    widgetNetWorthTitle: "Patrimonio Neto y Saldo",
    widgetNetWorthDesc: "Gráfico de tendencia de saldo, activos y pasivos.",
    widgetCashflowTitle: "Flujo de Caja Mensual",
    widgetCashflowDesc:
      "Barra de ingresos vs. gastos de este mes y tasa de ahorro.",
    widgetAccountsTitle: "Franja de Cuentas",
    widgetAccountsDesc:
      "Tarjetas horizontales rápidas con los saldos de tus cuentas activas.",
    widgetTopCategoriesTitle: "Principales Categorías de Gasto",
    widgetTopCategoriesDesc:
      "Adónde fue tu dinero este mes con barras de progreso.",
    widgetRecentTxTitle: "Transacciones Recientes",
    widgetRecentTxDesc:
      "Tus últimos ingresos, gastos y transferencias registrados.",
    showDailyQuoteTitle: "Mostrar Frase de Inspiración Diaria",
    showDailyQuoteDesc:
      "Muestra una cita financiera dentro de la tarjeta de saludo.",
    quoteColorsTitle: "Apariencia de la Frase",
    quoteBgColor: "Color de Fondo",
    quoteTextColor: "Color de Texto",
    themeDefault: "Predeterminado",
    resetToDefault: "Restablecer Colores",
    cashflowCardTitle: "Flujo de Caja Mensual",
    netCashflowLabel: "Flujo Neto",
    cashflowIncome: "Ingresos",
    cashflowExpenses: "Gastos",
    savingsRateBadge: "%{rate}% ahorrado",
    accountsCardTitle: "Cuentas",
    noAccountsYet: "Aún no hay cuentas activas.",
    topCategoriesCardTitle: "Mayores Gastos de Este Mes",
    noSpendingThisMonth: "Aún no hay gastos registrados este mes.",
    viewAll: "Ver todo",
    stepCustomizeHomeTitle: "Personalizar Pantalla de Inicio",
    stepCustomizeHomeDesc:
      "Toca aquí en cualquier momento para mostrar, ocultar o reordenar las tarjetas del panel y cambiar entre diseños rápidos.",
    customizeHelpTitle: "Acerca de Personalizar Inicio",
    customizeHelpMessage:
      "Personaliza tu panel según cómo administras tu dinero:\n\n• Diseños Rápidos en 1 Toque: Cambia rápidamente entre Enfoque en Flujo de Caja, Patrimonio y Saldos, Vista Completa o Minimalista.\n• Mostrar u Ocultar Tarjetas: Activa o desactiva cada tarjeta con el interruptor.\n• Reordenar Tarjetas: Toca Reordenar para arrastrar y soltar o usar las flechas.",
    reorderCards: "Reordenar",
    reorderCardsTitle: "Reordenar Tarjetas del Panel",
    widgetQuickActionsTitle: "Acciones rápidas",
    quickActionExpense: "Gasto",
    quickActionIncome: "Ingreso",
    quickActionTransfer: "Transferir",
    quickActionAi: "Preguntar a Kai",
    recentTransactionsTitle: "Transacciones recientes",
    viewAllTransactionsAccessibility: "Ver todas las transacciones",
    noRecentTransactions: "Aún no hay transacciones registradas.",
    noRecentTransactionsHint:
      "Usa el botón + para registrar tu primera transacción.",
    transferToAccount: "Transferencia a %{account}",
    transactionFallback: "Transacción",
    viewTransactionAccessibility: "Ver transacción, %{title}",
    netWorth: "Patrimonio neto",
    assets: "Activos",
    liabilities: "Pasivos",
    allYears: "Todos los años",
    hidden: "Oculto",
    noPriorMonth: "Sin mes anterior",
    hideNetWorthChart: "Ocultar gráfico de patrimonio neto",
    showNetWorthChart: "Mostrar gráfico de patrimonio neto",
    showPeriodHistory: "Mostrar historial de patrimonio neto de %{period}",
    selectPoint: "Seleccionar %{label}",
    netWorthChartAccessibility:
      "Gráfico de historial de patrimonio neto que muestra patrimonio neto, activos y pasivos",
    netWorthChartHint: "Abre la vista de inspección en pantalla completa",
    inspectNetWorthChart: "Inspeccionar gráfico de patrimonio neto",
    colorWhite: "Blanco",
    colorDarkSlate: "Pizarra oscura",
    addCustomColor: "Agregar color personalizado",
    recordNewTransaction: "Registrar nueva transacción",
  },
  calendar: {
    firstOfMonth: "1.º del mes",
    endOfMonth: "Fin de mes",
    selectToday: "Seleccionar hoy",
    selectFirstDay: "Seleccionar el primer día del mes",
    selectEndDay: "Seleccionar el fin de mes",
    prevMonth: "Mes anterior",
    nextMonth: "Mes siguiente",
    today: "Hoy",
    yesterday: "Ayer",
    jumpToToday: "Ir a hoy",
    tabs: {
      transactions: "Transacciones",
      schedules: "Programadas",
      net: "Ingresos netos",
      balanceSheet: "Balance general",
      transactionsAccessibility: "Pestaña de transacciones",
      schedulesAccessibility: "Pestaña de programadas",
      netAccessibility: "Pestaña de ingresos netos",
      balanceSheetAccessibility: "Pestaña de balance general",
    },
    scope: {
      wholeMonth: "%{month} (Mes completo)",
      viewMonth: "Ver mes",
      viewEntireMonth: "Ver el mes completo",
      tapToInspect: "Toca un día para inspeccionar",
      recordsCountTapToInspect: "%{count} %{unit} · Toca un día para inspeccionar",
      onThisDay: "%{count} %{unit} este día",
      balancesAsOfThisDay: "Saldos a este día (%{count} %{unit})",
      balancesAsOfEndOfMonth: "Saldos al fin de mes · Toca un día para inspeccionar",
      units: {
        transaction: "transacción",
        transactions: "transacciones",
        schedule: "transacción programada",
        schedules: "transacciones programadas",
        account: "cuenta",
        accounts: "cuentas",
        record: "registro",
        records: "registros",
        item: "elemento",
        items: "elementos",
        occurrence: "ocurrencia",
        occurrences: "ocurrencias",
        category: "categoría",
        categories: "categorías",
        pocket: "apartado",
        pockets: "apartados",
      },
    },
    metrics: {
      inflow: "Entradas",
      outflow: "Salidas",
      net: "Neto",
      assets: "Activos",
      liabilities: "Pasivos",
      netWorth: "Patrimonio neto",
      totalDue: "Total a pagar",
      upcoming: "Próximos",
      posted: "Registrados",
      netResult: "Resultado neto",
      savingsRate: "Tasa de ahorro",
      monthForecast: "Previsión mensual",
      itemCount: "%{count} %{unit}",
    },
    schedules: {
      upcoming: "Próximo",
      dueNow: "Vence hoy",
      failed: "Fallido",
      posted: "Registrado",
      skipped: "Omitido",
      autoPosts: "Registro automático",
      post: "Registrar",
      retry: "Reintentar",
      skip: "Omitir",
      postAccessibility: "Registrar ocurrencia ahora",
      retryAccessibility: "Reintentar registro de ocurrencia",
      skipAccessibility: "Omitir ocurrencia",
      manageRecurring: "Gestionar transacciones recurrentes",
    },
    net: {
      netCashflow: "Flujo neto de caja",
      surplus: "Superávit",
      deficit: "Déficit",
      inflowLegend: "Entradas: %{percent}%",
      outflowLegend: "Salidas: %{percent}%",
      topCategories: "Categorías con mayor gasto",
      monthEndProjection: "Proyección de fin de mes",
      projectedSurplus: "Superávit proyectado",
      projectedDeficit: "Déficit proyectado",
      forecastDescription: "Posición neta de caja estimada a fin de mes combinando transacciones registradas con facturas programadas restantes e ingresos previstos.",
    },
    balanceSheet: {
      selectedDay: "Día seleccionado",
      monthEnd: "Fin de mes",
      positive: "Positivo",
      deficit: "Déficit",
      totalAssets: "Total de activos",
      totalLiabilities: "Total de pasivos",
      assets: "Activos",
      liabilities: "Pasivos",
      availableUnallocated: "Disponible (No asignado)",
      balanceAccessibility: "%{name}, saldo %{balance}",
    },
    empty: {
      noTransactionsTitle: "No se encontraron transacciones",
      noTransactionsMonth: "No hay transacciones registradas en este mes.",
      noTransactionsDay: "No hay transacciones registradas el %{date}.",
      noSchedulesTitle: "No se encontraron programaciones",
      noSchedulesMonth: "No hay transacciones recurrentes programadas para este mes.",
      noSchedulesDay: "No hay transacciones programadas o facturas debidas el %{date}.",
      noExpensesPeriod: "No hay gastos registrados en este período.",
      noAssetAccounts: "No hay cuentas de activos registradas.",
      noLiabilities: "No hay pasivos registrados.",
    },
    loading: {
      calendar: "Cargando calendario...",
      transactions: "Cargando transacciones...",
      schedules: "Cargando programadas...",
      netEarnings: "Calculando ingresos netos...",
      balanceSheet: "Cargando balance general...",
    },
    confirm: {
      deleteTransactionTitle: "Eliminar transacción",
      deleteTransactionMessage: "¿Estás seguro de que deseas eliminar esta transacción?",
      postScheduleTitle: "Registrar transacción programada",
      postScheduleMessage: "¿Deseas registrar esta transacción programada ahora?",
      postNow: "Registrar ahora",
      skipScheduleTitle: "Omitir ocurrencia programada",
      skipScheduleMessage: "Esta ocurrencia se marcará como omitida y no registrará una transacción.",
      skipOccurrence: "Omitir ocurrencia",
    },
    dayAccessibility: "Día %{day}, %{date}",
    loadMore: "Mostrando %{visible} de %{total} registros",
    loadNext50: "Cargar siguientes 50",
  },
  accountsWalkthrough: {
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
  },
  accountFormWalkthrough: {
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
  },
  accountGroupSetupWalkthrough: {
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
  },
  accountTypeFormWalkthrough: {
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
  },
  transactionFormWalkthrough: {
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
  },
  scheduledTransactionsWalkthrough: {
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
  },
  scheduleCongratulations: {
    title: "¡Primera programación creada! 🎉",
    subtitle: "Automatiza tus finanzas recurrentes",
    message:
      "Tu transacción recurrente está configurada. Kaizen te alertará cuando venza o la publicará automáticamente.",
    button: "Explorar recorrido de programadas",
  },
  scheduleFormWalkthrough: {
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
  },
  categoryFormWalkthrough: {
    stepGroupTypeTitle: "Tipo de grupo",
    stepGroupTypeDesc: "Elige si esta categoría registrará Gastos o Ingresos.",
    stepNameTitle: "Nombre de categoría",
    stepNameDesc:
      "Ingresa un nombre claro, como Comida o Transporte.",
    stepIconTitle: "Ícono de categoría",
    stepIconDesc:
      "Elige un ícono intuitivo para identificar esta categoría en transacciones e informes.",
    stepColorTitle: "Color del tema",
    stepColorDesc:
      "Selecciona un color distintivo para gráficos, insignias e identificación visual.",
    stepCustomColorTitle: "Agregar color personalizado",
    stepCustomColorDesc:
      "Ingresa cualquier código hexadecimal personalizado para personalizar tus categorías.",
    stepCancelTitle: "Cancelar",
    stepCancelDesc: "Descarta los cambios y regresa sin crear la categoría.",
    stepSaveTitle: "Crear categoría",
    stepSaveDesc:
      "Guarda y activa tu nueva categoría para utilizarla en transacciones y presupuestos.",
  },
  pocketFormWalkthrough: {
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
  },
  presetFormWalkthrough: {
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
  },
  noteEditorWalkthrough: {
    stepTitleTitle: "Título de la nota",
    stepTitleDesc:
      "Añade un título breve para organizar tus notas financieras o recordatorios.",
    stepContentTitle: "Contenido de la nota",
    stepContentDesc:
      "Escribe notas detalladas, planes financieros o listas de verificación.",
    stepColorTitle: "Código de color",
    stepColorDesc:
      "Elige un color para organizar visualmente notas relacionadas.",
    stepPinTitle: "Fijar al principio",
    stepPinDesc:
      "Mantén tus notas más importantes fijadas en la parte superior.",
    stepAttachmentsTitle: "Archivos adjuntos",
    stepAttachmentsDesc:
      "Adjunta fotos de recibos, facturas o garantías directamente a esta nota.",
    stepSaveTitle: "Guardar nota",
    stepSaveDesc:
      "Toca la marca de verificación para guardar tu nota de forma segura.",
  },
  customizeDashboardWalkthrough: {
    stepPreviewTitle: "Vista previa del panel",
    stepPreviewDesc:
      "Mira los cambios en vivo mientras ajustas y reordenas tus tarjetas.",
    stepCardsTitle: "Tarjetas y widgets",
    stepCardsDesc:
      "Activa, desactiva y arrastra para cambiar el orden de las tarjetas en tu pantalla de inicio.",
    stepDoneTitle: "Listo",
    stepDoneDesc:
      "Guarda tus preferencias de diseño y regresa a tu panel personalizado.",
  },
  txFilterWalkthrough: {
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
  },
  dataImportWalkthrough: {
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
  },
  budgetFormWalkthrough: {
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
  },
  goalFormWalkthrough: {
    introTitle: "Nueva Meta de Ahorro",
    introSubtitle: "Planifica y sigue tus objetivos",
    introMessage:
      "Establece montos objetivo, vincula cuentas o bolsillos y programa fechas límite. ¿Deseas un recorrido rápido por este formulario?",
    stepTitleTitle: "Título de la meta",
    stepTitleDesc:
      "Asigna un nombre a tu meta de ahorro, como Fondo de emergencia, Vacaciones o Auto nuevo.",
    stepTargetAmountTitle: "Monto objetivo",
    stepTargetAmountDesc:
      "Define el monto total que deseas ahorrar para este hito financiero.",
    stepLinkedAccountsTitle: "Cuentas y bolsillos vinculados",
    stepLinkedAccountsDesc:
      "Selecciona qué cuentas y bolsillos virtuales acumulan fondos para esta meta.",
    stepTargetDateTitle: "Fecha objetivo",
    stepTargetDateDesc:
      "Fija una fecha límite opcional para calcular tu ritmo de ahorro necesario.",
    stepIconTitle: "Ícono de la meta",
    stepIconDesc:
      "Elige un ícono motivador que represente visualmente tu objetivo.",
    stepAccentColorTitle: "Color de acento",
    stepAccentColorDesc:
      "Selecciona un color de tema para la barra de progreso y las tarjetas de la meta.",
    stepNotesTitle: "Notas y motivación",
    stepNotesDesc:
      "Agrega notas, recordatorios o motivos de por qué esta meta es importante para ti.",
    stepSaveTitle: "Guardar meta",
    stepSaveDesc:
      "Toca la marca de verificación para guardar tu meta y comenzar a medir tu progreso.",
  },
  transactionsWalkthrough: {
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
  },
  calendarWalkthrough: {
    introTitle: "¡Te damos la bienvenida al Calendario!",
    introSubtitle: "Línea de tiempo de tus finanzas",
    introMessage:
      "Visualiza el flujo de caja diario, facturas recurrentes y saldos proyectados en un calendario interactivo. ¿Te gustaría hacer un recorrido rápido?",
    stepArrowsTitle: "Navegación del calendario",
    stepArrowsDesc:
      "Usa las flechas de navegación para desplazarte entre meses anteriores y futuros, o volver al día de hoy.",
    stepTransactionsTitle: "Pestaña Transacciones",
    stepTransactionsDesc:
      "Revisa todos los ingresos, gastos y transferencias registrados para el día seleccionado o el mes completo.",
    stepSchedulesTitle: "Pestaña Programados",
    stepSchedulesDesc:
      "Supervisa pagos recurrentes, facturas programadas y próximos vencimientos directamente en el calendario.",
    stepNetTitle: "Pestaña Ganancias netas",
    stepNetDesc:
      "Analiza la diferencia entre ingresos y gastos, tendencias de flujo de caja y trayectoria neta.",
    stepBalanceSheetTitle: "Pestaña Balance general",
    stepBalanceSheetDesc:
      "Monitorea activos, pasivos y patrimonio neto proyectados a lo largo de tu calendario en un solo vistazo.",
  },
  categoriesWalkthrough: {
    introTitle: "¡Te damos la bienvenida a Categorías!",
    introSubtitle: "Organiza tus ingresos y gastos",
    introMessage:
      "Personaliza grupos de categorías, íconos y subcategorías para clasificar cada transacción. ¿Te gustaría hacer un recorrido rápido?",
    stepTypeToggleTitle: "Gastos e Ingresos",
    stepTypeToggleDesc:
      "Alterna entre categorías de gastos y fuentes de ingresos para organizar y personalizar tus flujos de efectivo.",
    stepReorderGroupsTitle: "Reordenar categorías",
    stepReorderGroupsDesc:
      "Reorganiza los grupos de categorías en tu orden preferido para selectores e informes.",
    stepPresetsIconTitle: "Preajustes de categorías",
    stepPresetsIconDesc:
      "Carga rápidamente paquetes iniciales de categorías seleccionadas o administra los preajustes integrados.",
    stepNewCategoryTitle: "Nueva categoría",
    stepNewCategoryDesc:
      "Crea un grupo de categorías personalizado con colores, íconos y clasificación a tu medida.",
    stepReorderSubTitle: "Reordenar subcategorías",
    stepReorderSubDesc:
      "Organiza y jerarquiza subcategorías dentro de este grupo para un etiquetado más ágil.",
    stepAddSubTitle: "Agregar subcategoría",
    stepAddSubDesc:
      "Agrega subcategorías detalladas dentro de este grupo para un control financiero más minucioso.",
  },
  budgets: {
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
  },
  budgetCongratulations: {
    title: "¡Primer presupuesto creado!",
    subtitle: "Gestión inteligente del gasto",
    message:
      "¡Has creado con éxito tu primer presupuesto por categoría! Controla límites de gasto, evita excesos y supervisa saldos transferibles con confianza.",
    button: "Explorar funciones de presupuesto",
  },
  budgetsWalkthrough: {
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
  },
  goalCongratulations: {
    title: "¡Primer objetivo creado!",
    subtitle: "Meta fijada para el éxito",
    message:
      "¡Felicitaciones por fijar tu primera meta de ahorro! Monitorea tu progreso, vincula cuentas y mantén la motivación para forjar tu futuro financiero.",
    button: "Explorar recorrido de objetivos",
  },
  goals: {
    filters: {
      all: "Todas las metas",
      inProgress: "En progreso",
      completed: "Completadas",
    },
    summary: {
      totalTarget: "OBJETIVO TOTAL",
      savedSoFar: "Ahorrado hasta ahora",
      remainingShortfall: "Faltante restante",
      inProgress: "En progreso",
      completed: "Completadas",
      totalGoals: "Total de metas",
    },
    card: {
      currentBalance: "Saldo actual",
      target: "Objetivo",
      percentCompleted: "%{percent}% completado",
      toGo: "faltan %{amount}",
      reached: "¡Alcanzada!",
      statusActive: "Activa",
      statusCompleted: "Completada",
      statusPaused: "Pausada",
      pastDeadline: "Fecha límite pasada: %{date}",
      targetWithDays: "Objetivo: %{date} (quedan %{days} días)",
      paceGuidance: "💡 Ahorra %{pace}/mes para llegar a tiempo",
      noLinkedFunds: "Sin fondos vinculados",
      accountsCountSingle: "%{name}",
      accountsCountMultiple: "%{count} cuentas: %{names}",
      pocketsCountSingle: "%{name}",
      pocketsCountSingleWithAccount: "%{name} (%{accountName})",
      pocketsCountMultiple: "%{count} bolsillos: %{names}",
      linkedSummary: "%{accountsCount} %{accountsLabel}, %{pocketsCount} %{pocketsLabel}",
      accountLabelOne: "cuenta",
      accountLabelMany: "cuentas",
      pocketLabelOne: "bolsillo",
      pocketLabelMany: "bolsillos",
      addFunds: "Añadir fondos",
      markAsCompleted: "Marcar como completada",
      markAsInProgress: "Marcar como en progreso",
      increaseTarget: "Aumentar objetivo",
      editGoal: "Editar meta",
      deleteGoal: "Eliminar meta",
      accessibilityGoal: "Meta %{name}",
      accessibilityMarkCompleted: "Marcar %{name} como completada",
      accessibilityMarkInProgress: "Marcar %{name} como en progreso",
      accessibilityIncreaseTarget: "Aumentar objetivo de %{name}",
    },
    empty: {
      titleAll: "No hay metas de ahorro creadas",
      titleInProgress: "No hay metas activas en progreso",
      titleCompleted: "Aún no hay metas completadas",
      subtitleAll: "Crea tu primera meta, vincúlala a una cuenta y sigue tu progreso de ahorro con saldos en vivo y fechas límite usando el botón +.",
      subtitleFiltered: "Ajusta tu filtro o crea una nueva meta para seguir tu progreso.",
      createFirst: "+ Crear primera meta",
    },
    delete: {
      title: "Eliminar meta de ahorro",
      message: "¿Seguro que quieres eliminar \"%{name}\"? Esta acción no se puede deshacer.",
      confirm: "Eliminar meta",
      cancel: "Conservar meta",
    },
    form: {
      titleCreate: "Crear meta",
      titleEdit: "Editar meta",
      nameLabel: "Nombre de la meta",
      namePlaceholder: "ej., Fondo de emergencia, Vacaciones",
      targetAmountLabel: "Monto objetivo",
      currencyLabel: "Moneda",
      targetDateLabel: "Fecha objetivo (Opcional)",
      selectDate: "Seleccionar fecha objetivo",
      clearDate: "Borrar fecha",
      linkedFundsLabel: "Cuentas / Bolsillos vinculados",
      linkFundsButton: "Vincular fondos",
      appearanceLabel: "Icono y color",
      notesLabel: "Notas (Opcional)",
      notesPlaceholder: "Añade notas o motivación para esta meta...",
      save: "Guardar meta",
      saving: "Guardando...",
      cancel: "Cancelar",
      currencyMismatchWarning: "Las cuentas o bolsillos vinculados con monedas distintas no aportarán saldo a esta meta.",
      currencyMismatchItem: "Moneda no coincidente (%{currency})",
      notCounted: "no contabilizado",
      includedInParentShort: "incluido en cuenta principal",
      changeIcon: "Cambiar icono",
      accentColor: "Color de acento",
      choosePaletteColor: "Elige un color de la paleta o añade el tuyo.",
      addCustomColor: "Añadir color personalizado",
      helpLinkedTitle: "Cuentas y bolsillos vinculados",
      helpLinkedMessage: "Vincula cuentas y/o bolsillos. Sus saldos combinados en tiempo real siguen el progreso hacia esta meta.",
      helpDeadlineTitle: "Fecha objetivo (Límite)",
      helpDeadlineMessage: "Se utiliza para calcular el ritmo mensual de ahorro necesario.",
      targetDateModalTitle: "Fecha límite del objetivo",
      enterGoalTitle: "Por favor, introduce un título para la meta.",
    },
    picker: {
      title: "Vincular cuentas y bolsillos",
      subtitle: "Selecciona cuentas o bolsillos específicos para vincular a esta meta",
      searchPlaceholder: "Buscar cuenta, bolsillo o tipo...",
      selectedCount: "Fondos seleccionados (%{count})",
      linkSelected: "Confirmar fondos vinculados",
      accountsSection: "Cuentas",
      pocketsSection: "Bolsillos",
      noResults: "No se encontraron cuentas ni bolsillos",
      noResultsMatching: "No hay cuentas que coincidan con \"%{query}\"",
      noAvailableAccounts: "No hay cuentas disponibles para elegir",
      selectAll: "Seleccionar todos los fondos coincidentes",
      clearAll: "Borrar todas las selecciones",
      currencyFilterNotice: "Mostrando solo cuentas en %{currency}. Las cuentas en otras monedas no se pueden vincular a esta meta.",
      doubleCountRule: "Una cuenta y sus propios bolsillos no se pueden seleccionar juntos para evitar el doble conteo.",
      includedInParent: "Incluido en %{name}",
      combinedBalance: "Saldo combinado:",
      selectedPocketsActive: "Bolsillos seleccionados activos",
      asset: "Activo",
      liability: "Pasivo",
      defaultAccountType: "Cuenta",
      summaryAccountsPockets: "%{accCount} %{accLabel}, %{pockCount} %{pockLabel}",
      summarySingleType: "%{count} %{label}",
      zeroFunds: "0 fondos",
      selectedCountSummary: "%{summary} seleccionados",
      close: "Cerrar",
    },
    destination: {
      title: "Seleccionar destino para fondos",
      subtitle: "Elige a qué cuenta o bolsillo añadir fondos para \"%{name}\".",
      accountType: "Cuenta",
      pocketType: "Bolsillo",
      cancel: "Cancelar",
      methodTitle: "Añadir fondos",
      methodSubtitle: "Elige cómo financiar \"%{name}\".",
      recordIncome: "Registrar ingreso",
      recordIncomeDesc: "Añadir dinero nuevo depositado directamente a esta meta",
      transferFunds: "Transferir desde cuenta",
      transferFundsDesc: "Mover fondos existentes desde otra cuenta hacia esta meta",
      selectDestinationTitle: "Seleccionar ubicación de destino",
    },
    state: {
      loading: "Cargando metas...",
      updating: "Actualizando metas...",
      dismiss: "Descartar",
      retry: "Reintentar",
      loadingFunds: "Cargando cuentas y bolsillos...",
      deleteFailed: "Error al eliminar la meta.",
      updateFailed: "Error al actualizar el estado de la meta.",
      addGoalFab: "Agregar nueva meta",
    },
    validation: {
      titleRequired: "El nombre de la meta es obligatorio.",
      titleTooLong: "El nombre de la meta no puede superar los 80 caracteres.",
      notesTooLong: "Las notas no pueden superar los 500 caracteres.",
      amountPositive: "El monto objetivo debe ser mayor que cero.",
      currencyMismatch: "La moneda de la cuenta/bolsillo vinculada debe coincidir con la moneda de la meta.",
      parentChildConflict: "No se puede vincular una cuenta y su sub-bolsillo al mismo tiempo.",
      unexpectedError: "Ocurrió un error inesperado al guardar la meta.",
      saveFailed: "Error al guardar la meta.",
    },
  },
  goalsWalkthrough: {
    introTitle: "¡Te damos la bienvenida a Metas!",
    introSubtitle: "Haz realidad tus objetivos financieros",
    introMessage:
      "Monitorea tus metas de ahorro, vincula cuentas y sigue tu progreso hacia el futuro. ¿Te gustaría hacer un recorrido rápido?",
    stepTotalTargetTitle: "Meta total y progreso",
    stepTotalTargetDesc:
      "Supervisa tu meta de ahorro consolidada, fondos acumulados, porcentaje de avance y el monto restante en todos tus objetivos activos.",
    stepStatusFiltersTitle: "Filtros por estado",
    stepStatusFiltersDesc:
      "Filtra fácilmente entre Todos los objetivos, metas En progreso y logros Completados con contadores en tiempo real.",
    stepFirstItemMarkCompleteTitle: "Añadir fondos y completar",
    stepFirstItemMarkCompleteDesc:
      "Toca Add Funds para registrar rápidamente un ahorro en la cuenta vinculada, o márcala como completada al alcanzar tu meta.",
    stepFabTitle: "Agregar nuevo objetivo",
    stepFabDesc:
      "Toca el botón (+) en cualquier momento para crear una nueva meta, vincular cuentas bancarias o bolsillos, fijar fechas límite y calcular el ritmo mensual necesario.",
  },
  subscriptionCongratulations: {
    title: "¡Primera suscripción añadida!",
    subtitle: "Toma el control de tus facturas recurrentes",
    message:
      "¡Felicitaciones por registrar tu primera suscripción! Monitorea las cuentas regresivas de renovación, el total de gasto mensual y nunca te pierdas una fecha de pago.",
    button: "Explorar recorrido de suscripciones",
  },
  subscriptionsWalkthrough: {
    introTitle: "¡Te damos la bienvenida a Suscripciones!",
    introSubtitle: "Gestiona tus membresías y facturas periódicas",
    introMessage:
      "Lleva el control de tus servicios recurrentes, fechas de cobro y gasto mensual en un solo lugar. ¿Te gustaría hacer una guía rápida?",
    stepEmptyCreateTitle: "Registra tu primera suscripción",
    stepEmptyCreateDesc:
      "Toca aquí para añadir servicios de streaming, servicios básicos, gimnasio o licencias con ciclos de cobro personalizados.",
    stepBurnRateSummaryTitle: "Gasto mensual y anual",
    stepBurnRateSummaryDesc:
      "Supervisa tu costo total mensual y anualizado, servicios activos y la cuenta regresiva para tu próxima renovación.",
    stepFilterTabsTitle: "Filtros por estado",
    stepFilterTabsDesc:
      "Filtra rápidamente entre Todas, Activas, Pruebas gratuitas, En pausa, Canceladas y Archivadas.",
    stepFirstItemTitle: "Cuenta regresiva y acciones",
    stepFirstItemDesc:
      "Consulta próximas fechas de cobro, costos del ciclo y toca 'Mark Paid' o el botón de pausa para registrar pagos o pausar el servicio.",
    stepFabTitle: "Agregar nueva suscripción",
    stepFabDesc:
      "Toca el botón (+) en cualquier momento para registrar una nueva suscripción, seleccionar servicios populares y configurar alertas de recordatorio.",
  },
  notesWalkthrough: {
    introTitle: "¡Te damos la bienvenida a Notas!",
    introSubtitle: "Listas y notas financieras",
    introMessage:
      "Guarda listas de verificación, recibos, recordatorios e ideas financieras en un lugar organizado. ¿Te gustaría hacer un recorrido rápido?",
    stepEmptyCreateTitle: "Crea tu primera nota",
    stepEmptyCreateDesc:
      "Toca aquí para comenzar a capturar tus pensamientos, listas de verificación financieras, notas y fotos de recibos.",
    stepSearchTitle: "Buscar notas",
    stepSearchDesc:
      "Encuentra rápidamente cualquier nota buscando en títulos, listas de verificación o notas.",
    stepViewModeTitle: "Modo de visualización",
    stepViewModeDesc:
      "Alterna entre mosaicos cuadrados para una galería visual o una vista de lista compacta.",
    stepSortFilterTitle: "Filtro de modificación y orden",
    stepSortFilterDesc:
      "Ordena tus notas por fecha de última modificación (más reciente o más antigua) o alfabéticamente por título.",
    stepFirstItemTitle: "Vista previa y gestos de notas",
    stepFirstItemDesc:
      "Toca cualquier nota para ver o editar detalles. Cuando el modo de visualización sea lista, puedes deslizar hacia la izquierda para mostrar el botón de eliminar.",
    stepFabTitle: "Agregar nueva nota",
    stepFabDesc:
      "Toca el botón (+) en cualquier momento para crear una nueva nota con archivos adjuntos, etiquetas de color y opciones para fijar.",
  },
  creditCardsWalkthrough: {
    introTitle: "¡Te damos la bienvenida a Tarjetas de Crédito!",
    introSubtitle: "Monitoreo inteligente de tarjetas",
    introMessage:
      "Monitorea ciclos de facturación, fechas de corte, límites de crédito y cuotas activas en un solo lugar. ¿Deseas un recorrido rápido?",
    stepEmptyAddTitle: "Agregar tarjeta de crédito",
    stepEmptyAddDesc:
      "Toca aquí para crear una cuenta de tarjeta de crédito y controlar ciclos de facturación, cuotas y límites.",
    stepDueSummaryTitle: "Resumen de pagos vencidos",
    stepDueSummaryDesc:
      "Consulta los pagos totales que vencen este mes en todas tus tarjetas, junto con alertas de saldos vencidos.",
    stepAccountChipsTitle: "Selector de tarjetas",
    stepAccountChipsDesc:
      "Toca cualquier tarjeta para consultar sus saldos individuales, estados de cuenta y utilización de crédito.",
    stepLimitUtilizationTitle: "Límite y utilización de crédito",
    stepLimitUtilizationDesc:
      "Controla tu límite de crédito asignado y el anillo de utilización en tiempo real para cuidar tu historial.",
    stepMetricsTitle: "Actividad facturada y no facturada",
    stepMetricsDesc:
      "Supervisa el saldo facturado, los cargos no facturados del ciclo actual y la deuda pendiente total.",
    stepDueInstallmentsTitle: "Vencimiento y cuotas",
    stepDueInstallmentsDesc:
      "Revisa la próxima fecha de pago, el monto adeudado y la cantidad de planes de cuotas activos.",
    stepStatementsTitle: "Estados de cuenta y facturación",
    stepStatementsDesc:
      "Explora los estados de cuenta generados, revisa su estado pagado o vencido y consulta las compras desglosadas.",
    stepUnbilledTitle: "Compras sin facturar",
    stepUnbilledDesc:
      "Revisa los cargos realizados durante el ciclo de facturación actual antes de la fecha de corte.",
  },
  creditCardMonitoring: {
    loading: "Preparando la facturación de tarjetas...",
    errors: {
      loadFailed: "No se pudo cargar el seguimiento de tarjetas.",
    },
    empty: {
      title: "No hay tarjetas para supervisar",
      description:
        "Crea una cuenta de tarjeta de crédito para supervisar ciclos de facturación, plazos y uso.",
      action: "+ Añadir cuenta de tarjeta",
    },
    summary: {
      dueThisMonth: "VENCE ESTE MES",
      dueByMonthEnd: "VENCE ANTES DE FIN DE MES",
      dueByMonthEndHint:
        "Total pendiente con vencimiento en o antes del %{monthEnd}, incluidos estados anteriores.",
      dueInCalendarMonth: "Vence en este mes calendario",
      pastDue: "VENCIDO",
    },
    card: {
      limitSuffix: "límite",
      availableSuffix: "disponible",
    },
    metrics: {
      billed: "Facturado",
      unbilled: "Sin facturar",
      outstanding: "Pendiente",
    },
    details: {
      nextDue: "Próximo vencimiento",
      activeInstallments: "Plazos activos",
    },
    dates: {
      noPaymentDue: "Sin fecha de pago",
      noDate: "Sin fecha",
    },
    sections: {
      billedStatements: "Estados facturados",
      unbilledActivity: "Actividad sin facturar",
      statementHistory: "Historial de estados",
    },
    itemCount: "%{count} elemento",
    itemCount_other: "%{count} elementos",
    pills: {
      latest: "Más reciente",
      paid: "Pagado",
    },
    bill: {
      opening: "Estado inicial",
      dated: "Estado · %{date}",
    },
    statement: {
      openingBilledBalance: "Saldo inicial facturado",
      cutoff: "Corte: %{date}",
      duePrefix: "Vence %{date}",
      openingBalanceStatement: "Estado de saldo inicial",
      billedStatementTitle: "Estado facturado · %{date}",
      paymentDue: "Pago vence: %{date}",
      noPaymentDueDate: "Sin fecha de pago",
      totalBilled: "Total facturado",
      remainingBalance: "Saldo pendiente",
      historyTitle: "Estado · %{date}",
    },
    status: {
      paidInFull: "Pagado por completo",
      partiallyPaid: "Pagado parcialmente",
      pastDue: "Vencido",
      pastDuePartial: "Vencido · pagado parcialmente",
      remainingBalance: "Saldo pendiente",
    },
    activity: {
      unbilledTitle: "Actividad sin facturar",
      unbilledSubtitle: "Cargos del ciclo de facturación actual",
      noBilledItems: "No hay partidas facturadas en este estado.",
      noStatementsYet:
        "Aún no hay estados de facturación. Las compras recientes aparecerán en Actividad sin facturar hasta el corte.",
      viewAllBilled: "Ver las %{count} partidas facturadas",
      viewAllUnbilled: "Ver las %{count} partidas sin facturar",
      viewAllBilledAccessibility: "Ver las %{count} partidas facturadas",
      viewAllUnbilledAccessibility: "Ver las %{count} partidas sin facturar",
      billedItem: "Partida facturada",
      cardPurchase: "Compra con tarjeta",
      installmentPurchase: "Compra a plazos",
      dueOnDetail: "Vence %{date}",
    },
    unbilled: {
      oneTimePurchase: "Compra única",
      installmentRemaining:
        "Plazo de %{months} meses · principal pendiente",
      installmentBnpl:
        "Plazo %{months} meses · BNPL: primera factura el %{date}",
    },
    entry: {
      installment: "Plazo",
      openingBalance: "Saldo inicial",
      payment: "Pago",
      refund: "Reembolso",
      adjustment: "Ajuste",
      cardPurchase: "Compra con tarjeta",
      cardPayment: "Pago con tarjeta",
      cardCharge: "Cargo con tarjeta",
    },
    modal: {
      closeAccessibility: "Cerrar actividad",
      searchAccessibility: "Buscar transacciones",
      searchPlaceholder: "Buscar por descripción o fecha...",
      clearSearch: "Borrar búsqueda",
      showingCount: "Mostrando %{shown} de %{total} partidas",
      itemsCount: "%{count} partida",
      itemsCount_other: "%{count} partidas",
      emptyNoMatch: "No hay partidas coincidentes",
      emptyNoActivity: "No hay actividad para mostrar",
      emptyNoMatchHint: "Prueba con otra palabra clave o fecha.",
      emptyNoActivityHint: "No hay transacciones en este periodo.",
    },
    limitWarning: {
      dismissAccessibility: "Cerrar aviso de límite",
      title: "Límite de crédito superado",
      description:
        "Este gasto superará el límite de crédito de %{accountName}.",
      creditLimit: "Límite de crédito",
      currentOutstanding: "Deuda actual",
      thisExpense: "Este gasto",
      newTotalDebt: "Nueva deuda total",
      exceededBy: "Superado en",
      exceededByAmount: "%{amount} (%{percent}%)",
      proceed: "Continuar de todos modos",
      cancelEdit: "Cancelar y editar",
    },
    installment: {
      tooSmallOneTime:
        "El importe es demasiado bajo para plazos. Introduce un importe mayor o guárdalo como cargo único.",
      tooSmallTerm:
        "El importe es demasiado bajo para un plan de %{termMonths} meses. Usa como máximo %{maxTerm} meses o aumenta el importe.",
      zeroPrincipalRow:
        "El importe es demasiado bajo para un plan de %{termMonths} meses. Acorta el plazo o aumenta el importe.",
      unsupported: "El plan de plazos no es compatible.",
    },
  },
  reportsWalkthrough: {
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
  },
  settingsWalkthrough: {
    introTitle: "¡Te damos la bienvenida a Ajustes!",
    introSubtitle: "Personaliza tu experiencia Kaizen",
    introMessage:
      "Configura monedas, temas, recordatorios, seguridad y cuentas predeterminadas. ¿Te gustaría hacer un recorrido rápido?",
    stepLanguageTitle: "Preferencia de idioma",
    stepLanguageDesc:
      "Cambia entre inglés, español y filipino, o usa automáticamente el idioma predeterminado del sistema.",
    stepCurrencyTitle: "Configuración de moneda",
    stepCurrencyDesc:
      "Configura tu moneda principal de informes, monedas secundarias y tipos de cambio personalizados.",
    stepNicknameTitle: "Apodo de usuario",
    stepNicknameDesc:
      "Personaliza el saludo de tu panel con un nombre o apodo personalizado.",
    stepThemeTitle: "Tema y paleta",
    stepThemeDesc:
      "Elige entre temas modernos claros, oscuros y OLED vibrantes, o sigue el aspecto del sistema.",
    stepRemindersTitle: "Recordatorios y notificaciones",
    stepRemindersDesc:
      "Configura alarmas diarias de gastos y avisos de facturas para no olvidar ningún pago.",
    stepWidgetsTitle: "Widgets de pantalla de inicio",
    stepWidgetsDesc:
      "Fija accesos rápidos a transacciones y resúmenes financieros directamente en tu pantalla de inicio.",
    stepGuideHelperTitle: "Asistente de guía",
    stepGuideHelperDesc:
      "Muestra u oculta el botón flotante del tour en pantallas y formularios para reiniciar los recorridos guiados en cualquier momento.",
    stepKaiKnowledgeTitle: "Administrar conocimiento de Kai",
    stepKaiKnowledgeDesc:
      "Enséñale a Kai palabras clave para tus cuentas y categorías para que el registro por chat sea aún más inteligente.",
    stepGesturesTitle: "Gestos",
    stepGesturesDesc:
      "Configura gestos físicos como agitar tu teléfono para abrir rápidamente el chat con Kai o la entrada manual desde cualquier pantalla.",
    stepDefaultExpenseTitle: "Cuenta de gastos predeterminada",
    stepDefaultExpenseDesc:
      "Establece la cuenta y bolsillo preseleccionados automáticamente al registrar nuevos gastos.",
    stepDefaultIncomeTitle: "Cuenta de ingresos predeterminada",
    stepDefaultIncomeDesc:
      "Elige la cuenta de destino predeterminada para nuevos ingresos o nóminas.",
    stepHexColorsTitle: "Paleta de colores hexadecimales",
    stepHexColorsDesc:
      "Administra y crea colores hexadecimales para personalizar categorías, cuentas y etiquetas.",
    stepResetDataTitle: "Restablecer todos los datos",
    stepResetDataDesc:
      "Borra permanentemente todas las transacciones, cuentas y configuraciones para reiniciar.",
    stepLocalBackupTitle: "Copia de seguridad local",
    stepLocalBackupDesc:
      "Exporta e importa copias de seguridad encriptadas directamente en el almacenamiento de tu dispositivo.",
    stepGoogleDriveTitle: "Copia en Google Drive",
    stepGoogleDriveDesc:
      "Sincroniza tus datos de forma segura en Google Drive para copias automáticas en la nube.",
    stepSecurityTitle: "Contraseña y huella dactilar",
    stepSecurityDesc:
      "Protege tus registros financieros con desbloqueo por huella biométrica o PIN seguro.",
    stepProTitle: "Finance Pro - De por vida",
    stepProDesc:
      "Desbloquea cuentas ilimitadas, copia en la nube, adjuntos, recibos y rollover de presupuestos.",
    stepRestorePurchasesTitle: "Restaurar compras",
    stepRestorePurchasesDesc:
      "Restaura tu licencia Pro activa si reinstalas la app o cambias de dispositivo.",
    stepVersionHistoryTitle: "Historial de versiones",
    stepVersionHistoryDesc:
      "Consulta qué cambió en cada versión de la app, incluidas nuevas funciones, correcciones y mejoras.",
    stepDataImportTitle: "Importar datos",
    stepDataImportDesc:
      "Importa transacciones y archivos financieros externos a tu registro local.",
    stepQuickSearchTitle: "Búsqueda rápida",
    stepQuickSearchDesc:
      "Activa el acceso directo de búsqueda global para encontrar cuentas, categorías y registros rápidamente.",
    stepHapticsTitle: "Respuesta háptica",
    stepHapticsDesc:
      "Configura la vibración táctil al pulsar botones y registrar entradas en el teclado.",
    stepSoundTitle: "Efectos de sonido",
    stepSoundDesc:
      "Activa efectos de sonido agradables al registrar transacciones y completar acciones.",
    stepKaiChatModeTitle: "Modo de chat con Kai",
    stepKaiChatModeDesc:
      "Elige entre Modo Automático para registrar al instante o Modo Revisión para inspeccionar antes de guardar.",
    stepDeveloperMessageTitle: "Mensaje del desarrollador y meta",
    stepDeveloperMessageDesc:
      "Lee la historia personal, la visión y el propósito central detrás de Kaizen Finance.",
    stepSupportDevelopmentTitle: "Apoyar el desarrollo",
    stepSupportDevelopmentDesc:
      "Apoya el desarrollo continuo y las futuras actualizaciones de Kaizen Finance.",
    stepPrivacyTitle: "Política de privacidad",
    stepPrivacyDesc:
      "Revisa nuestro compromiso de privacidad y mantenimiento de tus datos exclusivamente en tu dispositivo.",
    stepTermsTitle: "Términos de servicio",
    stepTermsDesc:
      "Consulta los términos y condiciones que rigen el uso y los servicios de la aplicación.",
    stepAppVersionTitle: "Versión de la app",
    stepAppVersionDesc:
      "Comprueba el número de compilación instalado, la etiqueta de versión y los detalles del entorno.",
  },
  resetData: {
    dismissAccessibility: "Cerrar confirmación de restablecimiento de datos",
    title: "¿Restablecer todos los datos?",
    message:
      "Esto elimina permanentemente de este dispositivo tus cuentas, transacciones, presupuestos, objetivos, notas, configuraciones, archivos adjuntos y copias locales administradas por la aplicación.",
    externalNote:
      "Los archivos ya guardados en Google Drive no se eliminan. Este dispositivo se desconecta de Google Drive y borra la configuración de Quick Sync.",
    confirmationInstruction: "Escribe RESET para confirmar",
    confirmationAccessibility:
      "Escribe RESET para confirmar el restablecimiento de todos los datos",
    deleteAll: "Eliminar todos los datos",
    resetFailed: "No se pudieron restablecer los datos de la app. Inténtalo de nuevo.",
  },
  security: {
    menuTitle: "Contraseña y huella digital",
    appLockedTitle: "Kaizen Finance",
    enterPasswordToUnlock:
      "Ingresa tu contraseña para desbloquear la aplicación",
    enterPasswordOrBiometrics:
      "Usa %{biometric} o ingresa tu contraseña para desbloquear",
    unlockWithBiometric: "Desbloquear con %{biometric}",
    tapToScan: "Toca para escanear %{biometric}",
    passwordPlaceholder: "Ingresa contraseña",
    hidePassword: "Ocultar contraseña",
    showPassword: "Ver contraseña",
    unlockButton: "Desbloquear",
    enterPassword: "Por favor ingresa tu contraseña.",
    incorrectPassword: "Contraseña incorrecta. Inténtalo de nuevo.",
    passwordSection: "CONTRASEÑA",
    appPassword: "Contraseña de la aplicación",
    passwordIsConfigured: "Configurada · Protege el acceso a la app",
    passwordNotConfigured: "No configurada · La app está desbloqueada",
    badgeActive: "ACTIVO",
    badgeOff: "DESACTIVADO",
    setPasswordButton: "Crear contraseña",
    changePasswordButton: "Cambiar",
    removePasswordButton: "Eliminar",
    biometricSection: "DESBLOQUEO BIOMÉTRICO",
    biometricTitle: "Desbloqueo con %{biometric}",
    defaultBiometricLabel: "Biometría",
    setupPasswordToActivate: "Configura contraseña para activar",
    biometricRequiresPassword:
      "El desbloqueo biométrico requiere crear una contraseña primero.",
    biometricNoHardware:
      "El sensor biométrico no está disponible en este dispositivo",
    biometricNotEnrolled:
      "No hay huellas registradas. Regístralas en los ajustes del dispositivo",
    biometricDescription: "Desbloquea más rápido usando tu %{biometric}",
    biometricCancelledFallback:
      "Escaneo biométrico cancelado. Por favor ingresa tu contraseña para desbloquear.",
    biometricLockoutFallback:
      "Demasiados intentos biométricos. Por favor ingresa tu contraseña para desbloquear.",
    biometricFailedFallback:
      "La verificación biométrica falló. Inténtalo de nuevo o ingresa tu contraseña.",
    securityNote:
      "Tus credenciales están cifradas en este dispositivo. Cuando está activado, la aplicación se bloquea automáticamente al minimizarla.",
    setPasswordTitle: "Crear contraseña de la app",
    changePasswordTitle: "Cambiar contraseña de la app",
    removePasswordTitle: "Eliminar contraseña de la app",
    savePasswordButton: "Guardar contraseña",
    updatePasswordButton: "Actualizar contraseña",
    removePasswordWarning:
      "Eliminar tu contraseña también desactivará el desbloqueo por huella digital. La app ya no se bloqueará al abrirla.",
    currentPasswordLabel: "Contraseña actual",
    currentPasswordPlaceholder: "Ingresa contraseña actual",
    newPasswordLabel: "Nueva contraseña",
    newPasswordPlaceholder: "Ingresa nueva contraseña (mín. 4 caracteres)",
    confirmPasswordLabel: "Confirmar contraseña",
    confirmPasswordPlaceholder: "Vuelve a ingresar la nueva contraseña",
    enterCurrentPassword: "Por favor ingresa tu contraseña actual.",
    passwordMinLength: "La contraseña debe tener al menos 4 caracteres.",
    passwordsDoNotMatch: "Las contraseñas no coinciden.",
    forgotPassword: "¿Olvidaste tu contraseña?",
    forgotPasswordTitle: "¿Olvidaste tu contraseña?",
    forgotPasswordSubtitle:
      "Elige cómo deseas recuperar el acceso a Kaizen Finance.",
    biometricResetTitle: "Restablecer con %{biometric}",
    biometricResetDesc:
      "Escanea tu %{biometric} para crear una nueva contraseña sin ingresar la actual.",
    verifyBiometricToReset: "Verificar %{biometric} para restablecer",
    biometricVerifiedBadge: "%{biometric} verificada",
    verifyWithBiometricToChange:
      "¿Olvidaste la actual? Verifica con %{biometric}",
    verifyWithBiometricToRemove:
      "¿Olvidaste tu contraseña? Eliminar con %{biometric}",
    emergencyResetSectionTitle: "RECUPERACIÓN DE EMERGENCIA",
    emergencyResetTitle: "Restablecimiento de emergencia",
    emergencyResetDesc:
      "Kaizen Finance funciona 100% sin conexión. Las credenciales se guardan en este dispositivo sin recuperación por correo o nube.",
    emergencyResetWarning:
      "Esto eliminará permanentemente todas las cuentas, transacciones, presupuestos, notas y ajustes locales, y quitará el bloqueo.",
    emergencyResetButton: "Restablecer datos de la app...",
    emergencyResetConfirmTitle: "¿Restablecer todos los datos?",
    emergencyResetConfirmDesc:
      "Esto eliminará permanentemente todos tus datos financieros y quitará el bloqueo. Esta acción no se puede deshacer.",
    emergencyResetInstruction:
      "Escribe RESET para confirmar el restablecimiento",
    emergencyResetAction: "Borrar todo y desbloquear",
    resetSuccessfulUnlocking: "Contraseña actualizada. Desbloqueando...",
    setNewPasswordTitle: "Nueva contraseña",
    setNewPasswordDesc: "Ingresa y confirma tu nueva contraseña.",
    saveAndUnlockButton: "Guardar y desbloquear",
  },
  pro: {
    badge: "PRO",
    lifetime: "De por vida",
    oneTimeOffer: "Oferta Única",
    unlockPro: "Desbloquear Pro",
    proActive: "Pro De Por Vida Activo",
    allFeaturesUnlocked: "Todas las funciones activas · Sin anuncios",
    sidebarTitle: "Finanzas Pro · De Por Vida",
    sidebarSubtitle: "Sin Anuncios · Reportes Avanzados",
    sidebarUnlockBtn: "Mejorar a Pro",
    paywallTitle: "Mejora a Kaizen Pro",
    paywallSubtitle:
      "Toma el control total de tus finanzas con acceso de por vida a análisis avanzados y una experiencia sin anuncios.",
    paywallLifetimeBadge: "PAGO ÚNICO · ACCESO DE POR VIDA",
    paywallUpgradeBtn: "Desbloquear Pro De Por Vida (%{price})",
    paywallProcessing: "Procesando...",
    featuresLeadIn: "Esto es lo que obtendrás al mejorar a Pro:",
    launchSpecialBadge: "OFERTA ESPECIAL DE LANZAMIENTO",
    launchSpecialSubtitle: "Por tiempo limitado · Ahorra 60%",
    launchRegularPrice: "₱499",
    launchPromoPrice: "₱199",
    launchDiscountBadge: "60% OFF",
    launchSavingsText: "AHORRA ₱300",
    launchSubtext:
      "Pago único · Acceso de por vida · Actualizaciones para siempre",
    launchUpgradeBtn: "Aprovechar Oferta (%{price})",
    featureModalUpgradeBtn: "Aprovechar Oferta (%{price}) · 60% OFF",
    exploreAllFeatures: "Ver Todas las Funciones Pro →",
    swipeCardsHint: "Desliza a la izquierda o derecha para ver las funciones",
    guaranteeText: "Pago único · 100% Privado · Restaura en cualquier momento",
    limits: {
      accountsTitle: "¡Tu portafolio está creciendo!",
      accountsDesc:
        "¡Has completado tus primeras %{count} cuentas — excelente organización! Pasa a Kaizen Pro para cuentas ilimitadas, subcuentas y seguimiento patrimonial completo.",
      pocketsDesc:
        "¡Estás organizando tus finanzas como un profesional! Mejora a Kaizen Pro para crear subcuentas ilimitadas y segmentar tus ahorros y gastos.",
      budgetsTitle: "¡Dominando tus gastos!",
      budgetsDesc:
        "¡Estás controlando activamente %{count} presupuestos por categoría! Mejora a Kaizen Pro para presupuestos ilimitados con renovación inteligente de excedentes y alertas de umbral.",
      goalsTitle: "¡Grandes metas en marcha!",
      goalsDesc:
        "¡Has establecido tus primeros %{count} hitos de ahorro! Acelera tu camino con Kaizen Pro para metas ilimitadas, fechas objetivo y seguimiento multicuenta.",
      schedulesTitle: "¡Automatizando tus finanzas!",
      schedulesDesc:
        "¡Te mantienes al día con tus pagos! Mejora a Kaizen Pro para transacciones recurrentes ilimitadas, registro automático en segundo plano y análisis de recurrencia.",
      notesTitle: "¡Excelente registro de notas!",
      notesDesc:
        "¡Has completado tus primeras %{count} notas financieras! Desbloquea Kaizen Pro para notas ilimitadas, adjuntar fotos de recibos y etiquetas personalizadas.",
      subscriptionsTitle: "¡Controlando tus suscripciones!",
      subscriptionsDesc:
        "¡Has registrado tus primeras %{count} suscripciones! Mejora a Kaizen Pro para suscripciones ilimitadas, analíticas de cobros recurrentes y seguimiento automático.",
      restoreAccountDesc:
        "Restaurar esta cuenta superaría tus %{count} cuentas activas. Mejora a Kaizen Pro para cuentas ilimitadas y total libertad.",
      restorePocketDesc:
        "Restaurar esta subcuenta superaría tus %{count} bolsillos para esta cuenta. Mejora a Kaizen Pro para subcuentas ilimitadas.",
      restoreScheduleDesc:
        "Restaurar este cronograma superaría tus %{count} transacciones recurrentes. Mejora a Kaizen Pro para cronogramas ilimitados.",
      restoreSubscriptionDesc:
        "Restaurar esta suscripción superaría tus %{count} suscripciones activas. Mejora a Kaizen Pro para suscripciones ilimitadas.",
    },
    restorePurchases: "Restaurar Compras",
    restoring: "Restaurando...",
    restoreSuccessTitle: "Compras Restauradas",
    restoreSuccessMsg:
      "¡Tu estado Pro de por vida ha sido restaurado exitosamente!",
    restoreNotFoundTitle: "Sin Compras Encontradas",
    restoreNotFoundMsg:
      "No encontramos una compra activa de Lifetime Pro para la cuenta actualmente activa en tu Google Play Store.\n\nConsejo: Las compras se vinculan a tu cuenta de Google Play Store. Si compraste con otra cuenta, abre la app de Google Play Store, cambia de cuenta en el icono de perfil y vuelve a intentar restaurar.",
    restoreErrorTitle: "Fallo al Restaurar",
    restoreErrorMsg:
      "No se pudieron restaurar las compras. Por favor intenta de nuevo.",
    purchaseSuccessTitle: "¡Bienvenido a Pro!",
    purchaseSuccessMsg:
      "¡Gracias por apoyar a Kaizen Finance! Todas las funciones Pro ya están desbloqueadas.",
    disclaimer:
      "El pago se cargará a tu cuenta de Google Play al confirmar la compra. Esta es una compra única no consumible sin tarifas recurrentes.",
    reportsLockedTitle: "¿Listo para una Claridad Financiera Total?",
    reportsLockedSubtitle:
      "Ya controlas tus gastos diarios — ¡ahora mira el panorama completo! Eleva tus finanzas con gráficos ejecutivos de flujo de caja, balance general y trayectoria de patrimonio neto.",
    reportsLockedCta: "Desbloquear Acceso De Por Vida",
    widgetsLockedTitle: "Tu Dinero de un Vistazo",
    widgetsLockedSubtitle:
      "Mantente consciente de tu presupuesto sin siquiera abrir la app. Fija gráficos interactivos de gasto mensual y patrimonio neto en tu pantalla de inicio.",
    widgetsLockedCta: "Desbloquear Widgets Pro",
    locked: {
      cloudSyncTitle: "Tranquilidad Total para tus Finanzas",
      cloudSyncDesc:
        "Tu historial financiero no tiene precio. Mantén cada transacción y presupuesto respaldado en tu Google Drive personal y restaura en un toque en cualquier momento.",
      securityTitle: "Privacidad de Nivel Bancario Solo para Tus Ojos",
      securityDesc:
        "Tus finanzas son personales. Agrega desbloqueo instantáneo con huella o Face ID para que tu patrimonio neto y transacciones estén completamente protegidos.",
      creditCardsTitle: "Evita Intereses y Cargos de Tarjetas de Crédito",
      creditCardsDesc:
        "Toma el mando de tus ciclos de facturación, fechas de corte, pagos en cuotas al 0% y alertas de límite de crédito para cuidar tu historial crediticio.",
      budgetRolloverTitle: "Haz que tu Presupuesto Sobrante Trabaje por Ti",
      budgetRolloverDesc:
        "¡Premia tus buenos hábitos! Traslada automáticamente el excedente no gastado al mes siguiente para que cada peso ahorrado cuente.",
      receiptsTitle: "Mantén Comprobantes Listos para Declarar",
      receiptsDesc:
        "No vuelvas a perder un recibo en papel o factura. Adjunta fotos directamente a tus transacciones y notas para una contabilidad sin esfuerzo.",
      autoPostTitle: "Ahorra Tiempo en Piloto Automático",
      autoPostDesc:
        "Ejecuta automáticamente ingresos y facturas recurrentes en sus fechas de vencimiento en segundo plano para no olvidar ningún pago.",
      fieldReceiptsTitle: "Contabilidad Lista para Impuestos",
      fieldReceiptsDesc:
        "Mantén facturas y comprobantes organizados adjuntando fotos en alta resolución directamente a tus registros.",
      fieldSplitTitle: "Precisión en Múltiples Categorías",
      fieldSplitDesc:
        "¡Un recibo, varias categorías! Divide fácilmente las compras de supermercado o compras grandes entre las cuentas exactas.",
      fieldInstallmentsTitle: "Control Total de Cuotas y Pagos",
      fieldInstallmentsDesc:
        "Toma el mando de tus compras a cuotas, compromisos a plazo y suscripciones con planes de amortización claros.",
      fieldLabelsTitle: "Claridad Financiera Multidimensional",
      fieldLabelsDesc:
        "Etiqueta transacciones por proyecto, viaje o evento para un filtrado y análisis profundo de tus gastos.",
      fieldQuickPresetsTitle: "Registro Ultra Rápido en 1 Toque",
      fieldQuickPresetsDesc:
        "Ahorra tiempo cada día registrando gastos frecuentes como café o transporte en un solo toque.",
      remindersMonthlyTitle: "Inicia el Mes con Máxima Claridad",
      remindersMonthlyDesc:
        "Celebra tus avances con un informe ejecutivo privado de flujo de caja, tasa de ahorro y patrimonio el primer día de cada mes.",
      remindersCreditCardsTitle: "Protege tu Calificación Crediticia",
      remindersCreditCardsDesc:
        "Anticípate a las fechas de corte y vencimiento con recordatorios proactivos adaptados a cada tarjeta.",
      remindersCreditLimitTitle: "Protección contra Deuda en Tiempo Real",
      remindersCreditLimitDesc:
        "Evita cargos por sobregiro y caídas en tu historial con alertas antes de rebasar el 80% de tu límite de crédito.",
      remindersScheduledTitle: "Nunca Olvides un Pago Programado",
      remindersScheduledDesc:
        "Anticípate a facturas, suscripciones y transferencias recurrentes con alertas inteligentes.",
      remindersBudgetTitle: "Mantén tus Gastos en Zona Segura",
      remindersBudgetDesc:
        "Mantén tus gastos controlados con avisos automáticos cuando una categoría se acerque al 80% y 100% de su límite.",
      remindersGoalsTitle: "Celebra Cada Meta de Ahorro",
      remindersGoalsDesc:
        "Mantén el entusiasmo con avisos previos a las fechas límite y felicitaciones al alcanzar el 50%, 75% y 100%.",
      accountHideSelectionTitle: "Registro Diario Sin Distracciones",
      accountHideSelectionDesc:
        "Mantén limpia la lista de cuentas al registrar gastos ocultando fondos de emergencia o bóvedas de ahorro.",
      accountHideReportsTitle: "Patrimonio Neto Real",
      accountHideReportsDesc:
        "Excluye depósitos en garantía o cuentas comerciales para que tus estadísticas reflejen exclusivamente tu riqueza personal.",
      fundGroupsTitle: "Control Multi-Portafolio",
      fundGroupsDesc:
        "Separa ahorros personales, flujos de negocio y proyectos independientes en grupos organizados con balances totales.",
      localBackupTitle: "Copia de Seguridad Local Automatizada",
      localBackupDesc:
        "Mantén el control total de tus registros con copias automáticas y cifradas diarias, semanales o mensuales en tu dispositivo.",
      quickSyncTitle: "Tranquilidad en la Nube en Tiempo Real",
      quickSyncDesc:
        "Cada gasto y cambio se respalda al instante en tu Google Drive personal de forma segura y en segundo plano.",
      hexColorsTitle: "Personalización Visual Exclusiva",
      hexColorsDesc:
        "Crea paletas de colores hex personalizadas para estilizar tus cuentas, categorías y etiquetas.",
      iconLibraryTitle: "Colección Ampliada de 200+ Íconos",
      iconLibraryDesc:
        "Personaliza cada cuenta, presupuesto y meta de ahorro con más de 200 íconos Lucide en alta definición.",
    },
  },
  transactions: {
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
  },
  chatWithKai: {
    modalTitle: "Chatear con Kai",
    modalSubtitle: "Tu asistente inteligente de finanzas personales",
    settingsTitle: "Configuración de Chat Kai",
    settingsSubtitle: "Configura el comportamiento al registrar transacciones",
    modeSectionTitle: "MODO DE REGISTRO DE TRANSACCIONES",
    modeReviewTitle: "Revisar Primero",
    modeReviewDesc:
      "Kai prepara un borrador para que lo revises y confirmes antes de guardar.",
    modeReviewPill: "Editar · Guardar",
    modeAutoTitle: "Guardado Automático",
    modeAutoDesc:
      "Kai registra transacciones al instante mientras chateas. Puedes editar o eliminar en cualquier momento.",
    modeAutoPill: "Editar · Eliminar",
    recordedBadge: "Registrado",
    tapToEdit: "Tocar para Editar",
    deleteButton: "Eliminar",
    deleteConfirmTitle: "¿Eliminar Transacción?",
    deleteConfirmMessage:
      "¿Estás seguro de que deseas eliminar esta transacción registrada?",
    deletedBadge: "Eliminado",
    deletedNotice: "La transacción fue eliminada",
    transactionNotFound:
      "Esta transacción ya no está disponible para editar.",
    manageKnowledgeLink: "Administrar Palabras Clave",
    inputPlaceholder: "ej. Gasté 500 en almuerzo en McDonald's de mi billetera",
    sectionTitle: "Palabras clave (Conocimiento de Kai)",
    bannerCategory:
      "Las palabras clave introducidas aquí enseñan a Kai a reconocer automáticamente esta categoría al registrar transacciones por chat.",
    bannerAccount:
      "Las palabras clave introducidas aquí enseñan a Kai a reconocer automáticamente esta cuenta al registrar transacciones por chat.",
    manageKeywords: "Palabras Clave de Reconocimiento",
    manageKeywordsSubtitle:
      "Asigna palabras clave a categorías para un reconocimiento preciso",
    manageKeywordsAction: "Administrar Palabras Clave",
    addKeywordPlaceholder: "Agregar palabra clave (ej. boba, grab, netflix)...",
    addKeywordPlaceholderCategory:
      "Añadir palabra clave (ej. supermercado, café, uber)...",
    addKeywordPlaceholderAccount:
      "Añadir palabra clave (ej. nómina, billetera, banco)...",
    addKeywordButton: "Agregar",
    keywordAdded: "Palabra clave agregada con éxito",
    keywordDeleted: "Palabra clave eliminada",
    keywordDuplicateInList: "La palabra clave '%{keyword}' ya está en la lista",
    keywordAlreadyExists:
      "La palabra clave '%{keyword}' ya está asignada a '%{entity}'",
    resetDefaults: "Restaurar Predeterminados",
    resetDefaultsConfirm:
      "¿Estás seguro de que deseas restaurar las palabras clave predeterminadas?",
    noKeywordsYet: "Aún no se han añadido palabras clave.",
    filterCategory: "Seleccionar Categoría",
    knowledgeHubTitle: "Administrar Conocimiento de Kai",
    knowledgeHubSubtitle:
      "Enseña a Kai a reconocer acciones, categorías y cuentas",
    selectorTitle: "Palabras clave (Conocimiento de Kai)",
    selectorSubtitle: "%{count} palabras clave",
    selectorSubtitleSingle: "1 palabra clave",
    selectorSaveFirstCategory:
      "Guarda la categoría primero para añadir palabras clave",
    selectorSaveFirstAccount:
      "Guarda la cuenta primero para añadir palabras clave",
    tabActions: "Acciones",
    tabCategories: "Categorías",
    tabAccounts: "Cuentas",
    tabMerchants: "Comercios",
    subTabMerchants: "Comercios",
    subTabMerchantKeywords: "Palabras clave",
    actionExpense: "Gasto",
    actionIncome: "Ingreso",
    actionTransfer: "Transferencia",
    actionExpenseDescription: "Palabras que indican gasto o salida de dinero",
    actionIncomeDescription:
      "Palabras que indican recepción de dinero o ingresos",
    actionTransferDescription:
      "Palabras que indican movimiento de dinero entre cuentas",
    searchPlaceholder: "Buscar...",
    addActionPlaceholder:
      "Añadir palabra de acción (ej. compré, pagué, transferí)...",
    tableHeaderKeyword: "Palabra clave",
    tableHeaderLanguage: "Idioma",
    tableHeaderActions: "Acciones",
    tableHeaderMerchant: "Comercio",
    tableHeaderCategory: "Categoría",
    tableHeaderAccount: "Cuenta",
    tableHeaderAliases: "Alias",
    searchKeywordsPlaceholder: "Buscar palabras clave o idioma...",
    editKeywordTitle: "Editar Palabra Clave",
    saveChanges: "Guardar Cambios",
    cancel: "Cancelar",
    selectLanguage: "Idioma",
    langAny: "Cualquiera",
    langEn: "Inglés",
    langFil: "Filipino",
    langEs: "Español",
    changeCategory: "Cambiar Categoría",
    changeAccount: "Cambiar Cuenta",
    changeMerchant: "Cambiar Comercio",
    selectCategoryPrompt:
      "Selecciona una categoría para ver y administrar sus palabras clave.",
    selectAccountPrompt:
      "Selecciona una cuenta para ver y administrar sus palabras clave.",
    selectMerchantPrompt:
      "Selecciona un comercio para ver y administrar sus palabras clave de reconocimiento.",
    addKeywordPlaceholderMerchant: "Añadir alias (ej. mcdo, sbux, 711)...",
    addMerchantPlaceholder: "Nombre del comercio (ej. Starbucks, Shell)...",
    defaultCategory: "Categoría Predeterminada",
    defaultAccount: "Cuenta Predeterminada",
    noDefaultCategory: "Ninguna (Opcional)",
    noDefaultAccount: "Ninguna (Opcional)",
    optionalBadge: "Opcional",
    aliasesCount: "%{count} alias",
    aliasesCountSingle: "1 alias",
    editMerchantTitle: "Editar Comercio",
    addMerchantTitle: "Añadir Comercio",
    deleteMerchantTitle: "Eliminar Comercio",
    deleteMerchantConfirm:
      "¿Estás seguro de que deseas eliminar '%{name}' y todas sus palabras clave de reconocimiento?",
    deleteMerchantKeywordTitle: "Eliminar Palabra Clave",
    deleteMerchantKeywordConfirm:
      "¿Estás seguro de que deseas eliminar esta palabra clave?",
    deleteKeywordTitle: "Eliminar Palabra Clave",
    deleteKeywordConfirm: "¿Estás seguro de que deseas eliminar '%{keyword}'?",
    deleteBtn: "Eliminar",
    noKeywordsMatching:
      'No se encontraron palabras clave que coincidan con "%{query}"',
    helpModalTitle: "Acerca del Conocimiento de Kai",
    helpModalSubtitle: "Cómo reconoce Kai tus mensajes",
    helpActionsTitle: "Palabras Clave de Acción",
    helpActionsDesc:
      "Enséñale a Kai qué verbos representan gastos (Expense), ingresos (Income) o transferencias entre cuentas (Transfer).",
    helpCategoriesTitle: "Reconocimiento de Categorías",
    helpCategoriesDesc:
      "Agrega palabras clave para aplicaciones, tiendas, servicios o marcas (ej. Netflix, Grab, Starbucks). Al mencionarlas en el chat, Kai seleccionará automáticamente la categoría adecuada.",
    helpAccountsTitle: "Reconocimiento de Cuentas",
    helpAccountsDesc:
      "Kai busca y coincide automáticamente con el Nombre de tu Cuenta de forma predeterminada (ej. 'usando BDO' o 'desde GCash'). Solo necesitas agregar palabras clave para apodos o abreviaturas (ej. 'billetera' para 'Billetera Efectivo', o 'nómina' para 'BPI Ahorros').",
    helpMerchantsTitle: "Reconocimiento de Comercios y Valores Predeterminados",
    helpMerchantsDesc:
      "Añade tiendas, restaurantes o servicios. Kai reconoce sus nombres y alias, rellenando automáticamente su categoría y cuenta de pago predeterminadas si no las especificaste en el chat.",
    helpLanguagesTitle: "Soporte Multi-idioma",
    helpLanguagesDesc:
      "Kai comprende el chat cotidiano en inglés, filipino y español. Escribe con naturalidad como 'gasté 200 en almuerzo desde bdo' o 'pagué 500 de luz con gcash'.",
    helpClose: "Entendido",
    unknownAccountError:
      "No pude encontrar una cuenta que coincida con '%{account}'. Por favor verifica el nombre de tu cuenta o agrégala en Conocimiento de Kai.",
    pickerSelectCategory: "Seleccionar Categoría",
    pickerSelectAccount: "Seleccionar Cuenta",
    pickerSelectMerchant: "Seleccionar Comercio",
    pickerSearchCategory: "Buscar categorías...",
    pickerSearchAccount: "Buscar cuentas...",
    pickerSearchMerchant: "Buscar comercios...",
    noCategoriesFound: "No se encontraron categorías",
    noAccountsFound: "No se encontraron cuentas",
    noMerchantsFound: "No se encontraron comercios",
    allCategories: "Todas",
    selectCategory: "Seleccionar Categoría:",
    browseAll: "Explorar Todo",
    chooseCorrectAmount: "Elige la cantidad correcta:",
    alwaysCategorizeAs: "¿Categorizar siempre '%{keyword}' como '%{category}'?",
    yesAlways: "Sí, siempre",
    justThisTime: "Solo esta vez",
  },
  widgetGallery: {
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
  },
  appUpdates: {
    updateDownloadedTitle: "Actualización lista para instalar",
    updateDownloadedDescription:
      "Se ha descargado una nueva versión de Kaizen. Reinicia ahora para completar la actualización.",
    restartToApply: "Reiniciar",
    later: "Más tarde",
  },
  netWorthInspect: {
    title: "Historial de patrimonio neto",
    growthTitle: "Crecimiento del patrimonio neto",
    tapToInspect: "Toca el gráfico para inspeccionar",
    inspectHint: "Toca o desliza por los meses para ver los detalles",
    latestRecord: "Registro más reciente",
    vsPrevious: "vs mes anterior",
    noPriorData: "Registro inicial",
    netWorth: "Patrimonio neto",
    assets: "Activos totales",
    liabilities: "Pasivos totales",
    noData: "No hay datos históricos disponibles",
  },
  reports: {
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
  },
  reminders: {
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
  },
  widgets: {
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
  },
} satisfies TranslationCatalogShape<TranslationCatalog>;
