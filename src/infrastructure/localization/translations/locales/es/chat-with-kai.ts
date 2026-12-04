import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const chatWithKai = {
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
  knowledgeLoadFailed:
    "No se pudo cargar el vocabulario de Kai. Revisa tus datos e inténtalo de nuevo.",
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
} satisfies TranslationCatalogShape<TranslationCatalog["chatWithKai"]>;
