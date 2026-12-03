import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const navigation = {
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
} satisfies TranslationCatalogShape<TranslationCatalog["navigation"]>;

export const brand = {
  tagline: "Mejora financiera continua",
  logoAccessibility: "Logotipo de %{name}",
} satisfies TranslationCatalogShape<TranslationCatalog["brand"]>;

export const privacy = {
  hideBalances: "Ocultar saldos",
  showBalances: "Mostrar saldos",
  stealthMode: "Modo de privacidad",
  stealthModeDescription:
    "Ocultar saldos y cifras financieras en toda la app",
} satisfies TranslationCatalogShape<TranslationCatalog["privacy"]>;
