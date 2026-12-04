import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const developerMessage = {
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
} satisfies TranslationCatalogShape<TranslationCatalog["developerMessage"]>;

export const supportDevelopment = {
  title: "Apoyar el Desarrollo",
  subtitle: "Ayuda a Kaizen Finance a crecer y llegar a más personas",
  badge: "APOYAR A KAIZEN",
  spreadSectionTitle: "DIFUNDE LA VOZ",
  directSectionTitle: "APOYO DIRECTO",
  feedbackSectionTitle: "PONTE EN CONTACTO",
  heroDescriptionFree:
    "Kaizen Finance se desarrolla de forma independiente como una app privada y sin conexión. Las cuentas gratuitas pueden ver anuncios opcionales y puedes controlar la analítica en Ajustes. Tu apoyo mantiene las actualizaciones constantes.",
  heroDescriptionPro:
    "Gracias por apoyar Kaizen Pro. Tu apoyo mantiene Kaizen independiente mientras tu plan elimina los anuncios en la app en este dispositivo.",
  proStatusLoading: "Comprobando estado Pro…",
  proActiveBadge: "COLABORADOR PRO ACTIVO",
  proActiveSubtitle:
    "¡Gracias por apoyar a Kaizen! Todas las funciones Pro están desbloqueadas.",
  rateTitle: "Valorar en Google Play",
  rateSubtitle:
    "Comparte tu experiencia en Google Play para apoyar a un desarrollador independiente",
  rateOpenFailedTitle: "No se pudo abrir Google Play",
  rateOpenFailedMessage:
    "No pudimos abrir la ficha de la tienda desde este dispositivo. Puedes intentarlo de nuevo o compartir el enlace de la ficha.",
  rateCopyLinkAction: "Compartir enlace de la ficha",
  rateAction: "Valorar Kaizen",
  shareTitle: "Compartir con Amigos",
  shareSubtitle:
    "Ayuda a otros a controlar sus finanzas sin conexión y de forma privada",
  shareAction: "Compartir App",
  shareMessage:
    "¡Estoy usando Kaizen Finance para controlar mis ingresos, gastos y bolsillos sin conexión y de forma privada! Pruébalo:",
  shareOpenFailedTitle: "No se pudo compartir Kaizen",
  shareOpenFailedMessage:
    "Compartir no está disponible en este dispositivo ahora. Puedes intentarlo de nuevo o compartir el enlace de la app de otra forma.",
  shareCopyLinkAction: "Compartir enlace de la app",
  feedbackTitle: "Enviar Comentarios y Sugerencias",
  feedbackSubtitle:
    "Cuéntanos qué te gustaría ver a continuación o reporta problemas",
  feedbackAction: "Enviar Comentarios",
  proTitle: "Actualizar a Kaizen Pro",
  proSubtitle:
    "Desbloquea bolsillos ilimitados, copia de seguridad en la nube y todas las funciones",
  proAction: "Ver Opciones Pro",
} satisfies TranslationCatalogShape<TranslationCatalog["supportDevelopment"]>;

export const inAppReview = {
  badge: "HITO ALCANZADO",
  title: "¡10 Transacciones Registradas! 🎉",
  description:
    "¡Estás construyendo hábitos financieros constantes! Si Kaizen te está ayudando a llevar el control de tu dinero, una breve valoración en Google Play significa mucho para un desarrollador independiente.",
  rateAction: "Valorar Kaizen ⭐",
  maybeLaterAction: "Quizás Más Tarde",
  dontAskAgain: "No volver a preguntar",
} satisfies TranslationCatalogShape<TranslationCatalog["inAppReview"]>;

export const feedbackHandoff = {
  defaultSubject: "Kaizen Finance - Comentarios del usuario",
  suggestionsSubject: "Kaizen Finance - Sugerencias y comentarios",
  developerSubject: "Kaizen Finance - Comentarios e ideas del desarrollador",
  bodyGreeting: "Hola equipo Kaizen,",
  bodyPrompt:
    "[Escribe aquí tus comentarios, solicitudes de funciones o preguntas]",
  bodyAppLine: "App: Kaizen Finance v%{version}",
  bodyPlatformLine: "Platform: %{platform}",
  unavailableTitle: "Enviar comentarios",
  unavailableMessage:
    "No pudimos abrir un cliente de correo automáticamente. Envía tus comentarios a %{email}.",
} satisfies TranslationCatalogShape<TranslationCatalog["feedbackHandoff"]>;

export const appUpdates = {
  updateDownloadedTitle: "Actualización lista para instalar",
  updateDownloadedDescription:
    "Se ha descargado una nueva versión de Kaizen. Reinicia ahora para completar la actualización.",
  restartToApply: "Reiniciar",
  later: "Más tarde",
} satisfies TranslationCatalogShape<TranslationCatalog["appUpdates"]>;
