import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const versionHistory = {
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
} satisfies TranslationCatalogShape<TranslationCatalog["versionHistory"]>;
