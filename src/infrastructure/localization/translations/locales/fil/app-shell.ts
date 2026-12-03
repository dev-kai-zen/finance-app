import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const navigation = {
  dashboard: "Dashboard",
  accounts: "Mga Account",
  transactions: "Mga Transaksyon",
  scheduledTransactions: "Naka-iskedyul na mga Transaksyon",
  calendar: "Kalendaryo",
  creditCards: "Mga Credit Card",
  creditCardMonitoring: "Pagsubaybay sa Credit Card",
  categories: "Mga Kategorya",
  budgets: "Mga Badyet",
  goals: "Mga Layunin",
  reports: "Mga Ulat",
  notes: "Mga Tala",
  subscriptions: "Mga Subscription",
  sqliteMonitor: "SQLite Monitor",
  settings: "Mga Setting",
  sendFeedback: "Magpadala ng Feedback",
  supportDevelopment: "Suporta at Feedback",
  localBackup: "Lokal na Backup",
  googleDriveBackup: "Google Drive Backup",
  language: "Wika",
  currencySetup: "Setup ng Currency",
  menu: "MENU",
  openMenu: "Buksan ang navigation menu",
  closeMenu: "Isara ang navigation menu",
  moreFeatures: "Higit pang features",
  moreFeaturesDescription:
    "Ipakita o itago ang opsyonal na menu items. Puwede mong baguhin ang mga ito anumang oras.",
  resetSimpleMenu: "Ibalik sa simpleng menu",
  scrollDown: "Mag-scroll pababa para sa higit pang mga item",
  scrollLeft: "Mag-scroll pakaliwa para sa higit pang mga item",
  scrollRight: "Mag-scroll pakanan para sa higit pang mga item",
} satisfies TranslationCatalogShape<TranslationCatalog["navigation"]>;

export const brand = {
  tagline: "Patuloy na pagpapabuti ng pananalapi",
  logoAccessibility: "Logo ng %{name}",
} satisfies TranslationCatalogShape<TranslationCatalog["brand"]>;

export const privacy = {
  hideBalances: "Itago ang mga balanse",
  showBalances: "Ipakita ang mga balanse",
  stealthMode: "Privacy mode",
  stealthModeDescription: "Itago ang mga balanse at halaga sa buong app",
} satisfies TranslationCatalogShape<TranslationCatalog["privacy"]>;
