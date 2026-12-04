import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const pro = {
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
  offerUnavailable:
    "El precio de la tienda no está disponible ahora. Comprueba tu conexión e inténtalo otra vez.",
  offerRetry: "Reintentar",
  launchUpgradeBtn: "Aprovechar Oferta (%{price})",
  featureModalUpgradeBtn: "Aprovechar Oferta (%{price}) · 60% OFF",
  exploreAllFeatures: "Ver Todas las Funciones Pro →",
  swipeCardsHint: "Desliza a la izquierda o derecha para ver las funciones",
  carouselPreviousCard: "Tarjeta anterior",
  carouselNextCard: "Tarjeta siguiente",
  carouselGoToCard: "Ir a la tarjeta %{index}",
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
  purchaseErrorTitle: "Compra Fallida",
  purchaseErrorMsg:
    "No pudimos completar tu compra. Inténtalo de nuevo en un momento.",
  billingBusyMsg:
    "Espera a que termine la solicitud actual de la tienda y vuelve a intentarlo.",
  storeUnavailableMsg:
    "La tienda no está disponible ahora. Revisa tu conexión e inténtalo de nuevo.",
  purchaseEntitlementErrorMsg:
    "El pago se completó, pero Pro no se activó. Prueba Restaurar compras o contacta soporte.",
  featureModalDefaultDescription:
    "Desbloquea herramientas avanzadas, entidades ilimitadas y una experiencia sin anuncios para siempre con un solo pago.",
  carousel: {
    analytics: {
      badge: "INFORMACIÓN E INFORMES",
      title: "Análisis Financiero Profundo",
      subtitle: "Mira a dónde va cada peso",
      description:
        "Tendencias interactivas de flujo de caja, comparaciones de balance, crecimiento del patrimonio neto y desglose detallado de gastos al alcance de tu mano.",
      highlights: {
        cashFlow: "Picos de Flujo de Caja",
        netWorth: "Crecimiento del Patrimonio",
        balanceSheets: "Balances",
        categories: "Desglose por Categoría",
      },
    },
    backup: {
      badge: "SINCRONIZACIÓN EN LA NUBE",
      title: "Copia de Seguridad en Google Drive",
      subtitle: "No pierdas ni una transacción",
      description:
        "Copias de seguridad cifradas automáticas en tu cuenta personal de Google Drive. Cambia de teléfono o restaura todas tus finanzas en segundos.",
      highlights: {
        schedule: "Programación Automática",
        restore: "Restauración Rápida en 1 Toque",
        encrypted: "Cifrado y Privado",
        multiDevice: "Seguro en Varios Dispositivos",
      },
    },
    unlimited: {
      badge: "SIN RESTRICCIONES",
      title: "Cuentas y Planificación Ilimitadas",
      subtitle: "Libertad financiera total",
      description:
        "Libérate de los límites del plan gratuito. Crea cuentas bancarias, sub-bolsillos, presupuestos con rollover, facturas recurrentes y metas de ahorro ilimitados.",
      highlights: {
        accounts: "Cuentas Ilimitadas",
        pockets: "Sub-bolsillos Ilimitados",
        budgets: "Presupuestos con Rollover Inteligente",
        goals: "Metas Ilimitadas",
      },
    },
    security: {
      badge: "PRIVACIDAD PRIMERO",
      title: "Biometría y Privacidad Local",
      subtitle: "Solo para tus ojos",
      description:
        "Protege tus finanzas con huella dactilar o Face ID y un código maestro seguro. Arquitectura 100% offline-first.",
      highlights: {
        biometrics: "Huella / Face ID",
        passcode: "Código Maestro de la App",
        hideBalances: "Ocultar Saldos Sensibles",
        local: "100% Almacenamiento Local",
      },
    },
    widgets: {
      badge: "PANTALLA DE INICIO Y HERRAMIENTAS",
      title: "Widgets en Vivo y Herramientas Pro",
      subtitle: "Sigue sin abrir la app",
      description:
        "Fija widgets interactivos de presupuesto y patrimonio neto en tu pantalla de inicio de Android. Adjunta fotos de recibos y controla ciclos de tarjetas de crédito.",
      highlights: {
        androidWidgets: "Widgets de Android",
        receipts: "Adjuntos de Recibos",
        creditCards: "Ciclos de Tarjetas de Crédito",
        colors: "Colores Hex Personalizados",
      },
    },
  },
  purchasePersistWarningTitle: "Pro activo por ahora — el guardado puede estar incompleto",
  purchasePersistWarningMsg:
    "Tu compra se completó, pero este dispositivo no pudo guardar Pro de forma segura. Mantente en línea y toca Restaurar compras antes de cerrar la app.",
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
} satisfies TranslationCatalogShape<TranslationCatalog["pro"]>;
