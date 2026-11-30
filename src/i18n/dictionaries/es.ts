import type { TranslationDictionary } from "./en.ts";

export const es: TranslationDictionary = {
  site: {
    defaultDescription:
      "Circuitos privados por Marruecos desde el norte mediterráneo hasta el desierto del Sahara y el sur atlántico, organizados directamente con especialistas locales acreditados.",
    tagline: "Del Norte mediterráneo al Sahara y al Sur atlántico",
    hoursDisplay: "Todos los días, 08:00 a 20:00 (GMT+1)",
  },
  nav: {
    ariaMain: "Navegación principal",
    ariaMobile: "Navegación móvil",
    ariaLanguageHeader: "Selector de idioma en la cabecera",
    ariaLanguageHero: "Selector de idioma en la portada",
    ariaLanguageFooter: "Selector de idioma en el pie de página",
    skipToContent: "Saltar al contenido principal",
    home: "Inicio",
    tours: "Circuitos",
    destinations: "Destinos",
    excursions: "Excursiones",
    customTrip: "A Medida",
    transfers: "Traslados",
    contact: "Contacto",
  },
  footer: {
    taglinePrefix:
      "Rutas privadas por Marruecos diseñadas directamente sobre el terreno con transporte oficial e historiadores locales.",
    ariaChannels: "Canales de contacto directo",
    ariaLegal: "Enlaces legales y del sitio",
    columnJourneys: "Viajes",
    columnRegions: "Regiones",
    columnAgency: "Agencia y Legal",
    columnContact: "Oficina de Marrakech",
    allTours: "Todos los circuitos por Marruecos",
    fromMarrakech: "Circuitos desde Marrakech",
    fromCasablanca: "Circuitos desde Casablanca",
    fromTangier: "Circuitos desde Tánger",
    fromFes: "Circuitos desde Fez",
    dayTrips: "Excursiones de un día",
    transfersFleet: "Traslados privados y flota",
    allDestinations: "Todos los destinos",
    regionMedNorth: "Norte mediterráneo",
    regionChefchaouen: "Chefchaouen y Rif",
    regionImperial: "Ciudades imperiales",
    regionMarrakechAtlas: "Marrakech y Alto Atlas",
    regionSahara: "Desierto del Sahara",
    regionAtlanticSouth: "Sur atlántico",
    planCustomTrip: "Diseñar un viaje a medida",
    privacyPolicy: "Política de privacidad (CNDP)",
    cookiePolicy: "Política de cookies",
    termsOfUse: "Términos de uso y CGV",
    cookiePreferences: "Preferencias de cookies",
    whatsappLabel: "WhatsApp",
  },
  whatsapp: {
    floatLabel: "Atención WhatsApp",
    floatAria: "Chatear con Mediterany Atlantic Sud en WhatsApp",
    defaultMessage:
      "Hola Mediterany Atlantic Sud, me gustaría planificar un viaje privado por Marruecos.",
  },
  cookie: {
    bannerAria: "Consentimiento de cookies",
    bannerTitle: "Configuración de cookies y privacidad",
    bannerText:
      "Utilizamos cookies esenciales para que los formularios funcionen y cookies opcionales solo con tu consentimiento explícito conforme a la Ley marroquí n.º 09-08.",
    acceptAll: "Aceptar todo",
    necessaryOnly: "Solo esenciales",
    customize: "Personalizar",
    dialogTitle: "Gestionar preferencias de cookies",
    dialogIntro:
      "Elige qué categorías opcionales autorizas. El almacenamiento estrictamente necesario permanece activo para garantizar la navegación y tus consultas.",
    closeAria: "Cerrar preferencias de cookies",
    strictlyNecessary: "Estrictamente necesarias",
    strictlyNecessaryDesc:
      "Necesarias para la navegación básica, el estado de los formularios y guardar tu preferencia.",
    alwaysActive: "Siempre activas",
    preferences: "Preferencias",
    preferencesDesc:
      "Recuerda tu idioma seleccionado y los filtros del planificador entre visitas.",
    analytics: "Medición",
    analyticsDesc:
      "Nos ayuda a conocer qué rutas y regiones de Marruecos consultan más los viajeros.",
    savePreferences: "Guardar preferencias",
    readPolicy: "Leer la Política de cookies",
  },
  hero: {
    ariaSection: "Destinos destacados de Marruecos",
    ariaControls: "Controles del carrusel",
    ariaSlides: "Diapositivas de portada",
    pauseLabel: "Pausar presentación",
    playLabel: "Reanudar presentación",
    nextSlideAria: "Siguiente destino",
    exploreTours: "Explorar circuitos privados",
    scrollDown: "Desplázate para descubrir",
    slides: [
      {
        eyebrow: "Desierto del Sahara",
        titleLeft: "SAHARA",
        titleRight: "DORADO",
        subtitle: "Dunas de Erg Chebbi y Erg Chigaga",
        description:
          "Cruza los puertos del Alto Atlas en 4x4 privado, cena bajo cielos estrellados en campamentos bereberes con baño privado y despierta entre dunas rosadas.",
        destination: "Desierto del Sahara, Merzouga",
        alt: "Atardecer sobre las dunas doradas de Erg Chebbi con caravana de dromedarios y campamento",
        ctaLabel: "Planificar ruta Sahara",
      },
      {
        eyebrow: "Norte mediterráneo",
        titleLeft: "CALAS",
        titleRight: "AZULES",
        subtitle: "Tánger, Tetuán y Alhucemas",
        description:
          "Recorre carreteras mediterráneas sobre acantilados desde el estrecho de Gibraltar hasta calas tranquilas del Rif, medinas andalusíes y estancias costeras.",
        destination: "Norte mediterráneo, Tánger",
        alt: "Cala turquesa del Mediterráneo y acantilados calizos en la costa norte de Marruecos",
        ctaLabel: "Planificar costa Norte",
      },
      {
        eyebrow: "Ciudades imperiales",
        titleLeft: "MARRUECOS",
        titleRight: "REAL",
        subtitle: "Marrakech, Fez y Alto Atlas",
        description:
          "Alójate en riads restaurados de cedro y zellige, recorre medinas históricas con historiadores oficiales y disfruta la gastronomía marroquí de temporada.",
        destination: "Marrakech y Alto Atlas",
        alt: "Terraza soleada de un riad en Marrakech con vistas a los tejados terracota y el Alto Atlas",
        ctaLabel: "Planificar ruta imperial",
      },
      {
        eyebrow: "Sur atlántico",
        titleLeft: "SUR",
        titleRight: "SALVAJE",
        subtitle: "Esauira, Legzira y Dajla",
        description:
          "Viaja hacia el sur entre arcos marinos tallados por el viento, olas de surf en Taghazout, murallas de Esauira y la laguna turquesa donde el Sahara toca el océano.",
        destination: "Sur atlántico, Legzira y Dajla",
        alt: "Arco natural de arenisca roja en la playa de Legzira en el sur atlántico de Marruecos",
        ctaLabel: "Planificar sur atlántico",
      },
    ],
  },
  home: {
    metaTitle: "Circuitos privados por Marruecos: Norte, Sahara y Sur",
    metaDescription:
      "Circuitos privados por Marruecos desde las calas mediterráneas de Tánger por Fez, Marrakech y Erg Chebbi hasta Esauira, Legzira y Dajla.",
    trustPillars: [
      {
        label: "Reserva directa con especialistas locales",
        detail:
          "Sin intermediarios internacionales: diseñado y operado directamente desde Marruecos.",
      },
      {
        label: "Cobertura completa de Norte a Sur",
        detail: "Norte mediterráneo, Rif, Ciudades Imperiales, Alto Atlas, Sahara y Sur atlántico.",
      },
      {
        label: "Flota oficial y guías acreditados",
        detail:
          "Furgonetas Mercedes, 4x4 Land Cruiser autorizados y guías historiadores titulados.",
      },
      {
        label: "Ritmo 100 % privado a tu medida",
        detail:
          "Sin prisas de autobús turístico: horarios flexibles y riads con encanto seleccionados.",
      },
    ],
    aboutHeading: "Dos mares, dunas imponentes y doce siglos de artesanía",
    aboutLead:
      "La mayoría de operadores repite la misma autopista. Diseñamos rutas privadas por todo Marruecos, desde las calas turquesa de Tánger y Alhucemas hasta Fez medieval, campamentos bajo las estrellas en el Sahara y el sur atlántico de Esauira, Legzira y Dajla.",
    aboutBody:
      "Cada itinerario combina vehículos 4x4 o Mercedes autorizados por el Ministerio con historiadores oficiales y riads restaurados, contratados directamente con nuestros especialistas en Marrakech y Tánger con precios transparentes en euros.",
    explorePrivateTours: "Explorar circuitos privados",
    contactOurDesk: "Contactar con nuestra oficina",
    responsibleHeading: "Nuestros estándares de viaje responsable",
    responsibleItems: [
      "Alianzas 100 % locales que apoyan riads familiares, albergues amazigh de montaña y cooperativas femeninas de argán y tejido.",
      "Cero paradas comerciales por comisión: cada visita se elige por su historia, arquitectura y talleres reales.",
      "Trato ético de dromedarios y campamentos solares de bajo impacto en Erg Chebbi y Erg Chigaga.",
      "Remuneración justa y cobertura social completa para nuestros conductores, guías oficiales y anfitriones del desierto.",
    ],
    licensingHeading: "Licencias y transparencia regulatoria (Marruecos)",
    licensingLabels: {
      legalEntity: "Entidad legal",
      ministry: "Ministerio de Turismo",
      activityClass: "Categoría de actividad",
      registry: "Registro mercantil",
      dataProtection: "Protección de datos",
    },
    regionsHeading: "Seis mundos distintos en un solo país",
    regionsLead:
      "Compara microclimas, mejores meses para viajar y rutas privadas por las costas marroquíes, montañas del Atlas, medinas imperiales y mares de arena.",
    allDestinationGuides: "Todas las guías regionales",
    corridorHeading: "Del estrecho mediterráneo al Sur atlántico",
    corridorLead:
      "La geografía de Marruecos es extensa. Consulta nuestras referencias reales de conducción entre Tánger, Chefchaouen, Fez, Merzouga, Marrakech, Esauira y Dajla para viajar sin prisas.",
    gatewaysHeading: "Cuatro puertas de entrada a Marruecos",
    gatewaysLead:
      "Compara la logística de recogida en aeropuerto o ferry y las rutas privadas directas con salida desde Marrakech, Casablanca, Tánger y Fez.",
    viewFleetTransfers: "Ver flota y traslados",
    directPickupTag: "Recogida directa",
    circuitsCount: { one: "{count} Circuito", other: "{count} Circuitos" },
    fromCityTemplate: "Desde {city}",
    cityRoutesTemplate: "Rutas {city}",
  },
  pages: {
    tours: {
      metaTitle: "Circuitos privados por Marruecos a medida (3 a 12 días)",
      metaDescription:
        "Descubre circuitos privados por Marruecos desde escapadas de 3 días al Sahara hasta grandes rutas de 12 días del Mediterráneo al Atlántico.",
      heroKicker: "Circuitos privados de la costa al Sahara",
      heroTitle: "Circuitos privados por Marruecos",
      heroDescription:
        "Filtra nuestros circuitos privados de 3 a 12 días por ciudad de salida, región o estilo de viaje. Cada ruta es exclusiva y se adapta a tus fechas.",
      heroCta: "Diseñar ruta a medida",
      gatewaysEyebrow: "Empieza donde aterrizas",
      gatewaysHeading: "Explora circuitos por ciudad de llegada",
      gatewaysLead:
        "¿Ya tienes vuelos o ferry desde España a Tánger? Empieza directamente desde tu aeropuerto o puerto de llegada con etapas ajustadas a tu horario.",
      fromCityTemplate: "Desde {city}",
      toursFromCityTemplate: "Circuitos desde {city}",
    },
    destinations: {
      metaTitle: "Regiones y destinos de Marruecos: Costa Norte, Atlas, Sahara y Sur",
      metaDescription:
        "Explora seis regiones marroquíes: Norte mediterráneo, Chefchaouen y Rif, Ciudades Imperiales, Marrakech y Alto Atlas, Sahara y Sur atlántico.",
      heroKicker: "Del Norte mediterráneo al Sur atlántico",
      heroTitle: "Seis regiones de Marruecos",
      heroDescription:
        "Desde calas turquesa y callejuelas azules del Rif hasta medinas imperiales, mares de arena del Sahara y acantilados salvajes del Atlántico sur.",
      heroCta: "Ver todos los circuitos",
      readRegionalGuide: "Leer guía regional",
      mapEyebrow: "Orientación y distancias",
      mapHeading: "Cómo se conectan las regiones de Marruecos",
    },
    excursions: {
      metaTitle: "Excursiones privadas de un día en Marruecos: Marrakech, Tánger y Costa",
      metaDescription:
        "Excursiones privadas de jornada completa en Marruecos: valle de Ourika, Esauira, Aït Benhaddou UNESCO, Chefchaouen desde Tánger, Rabat y arcos de Legzira.",
      heroKicker: "Salidas de un día desde Marrakech, Tánger y la costa",
      heroTitle: "Excursiones privadas en Marruecos",
      heroDescription:
        "¿Poco tiempo o base en una sola ciudad? Cada excursión opera con vehículo privado y horario flexible, regresando cómodamente a tu riad por la tarde.",
      heroCta: "Itinerario a medida",
      listEyebrow: "Escapadas privadas de un día",
      listHeading: "Seis excursiones privadas por Marruecos",
      listLead:
        "Selecciona cualquier ruta para consultar los tiempos reales de conducción, paradas destacadas, servicios incluidos y precios en euros.",
      ctaLabel: "Ver detalles de la excursión",
      footnote: "Excursión privada de un día",
    },
    transfers: {
      metaTitle: "Traslados privados al aeropuerto y flota con chófer en Marruecos",
      metaDescription:
        "Traslados privados con tarifa fija y trayectos interurbanos con chófer entre Marrakech, Casablanca, Tánger, Fez, Esauira y Agadir.",
      heroKicker: "Flota privada puerta a puerta",
      heroTitle: "Traslados privados y flota turística",
      heroDescription:
        "Conductores bilingües acreditados te reciben en llegadas de Marrakech, Casablanca, Tánger, Fez y Agadir en vehículos Mercedes y Ford Tourneo climatizados.",
      heroCta: "Solicitar presupuesto de traslado",
      tariffsEyebrow: "Tarifas fijas por vehículo",
      tariffsHeading: "Principales corredores interurbanos y aeropuertos",
      tariffsLead:
        "Todas las tarifas son por vehículo privado (no por persona) e incluyen peajes, combustible, seguro de pasajeros y recepción en aeropuerto o puerto.",
      fleetEyebrow: "Nuestros vehículos",
      fleetHeading: "Flota completa de turismo en Marruecos",
      quoteEyebrow: "Reserva tu conductor",
      quoteHeading: "Solicitar presupuesto de traslado privado",
    },
    customTrip: {
      metaTitle: "Diseña tu itinerario privado a medida en Marruecos",
      metaDescription:
        "Configura tu ruta privada por Marruecos paso a paso: elige regiones, ritmo, categoría de riads y viajeros para obtener una estimación inmediata en euros.",
      heroKicker: "Diseñador interactivo de rutas",
      heroTitle: "Planifica tu viaje privado por Marruecos",
      heroDescription:
        "Elige las regiones marroquíes, la duración del viaje y la categoría de alojamiento que mejor encajan con tu grupo para generar un plan día a día.",
      heroCta: "Ver circuitos listos",
    },
    contact: {
      metaTitle: "Contacta con nuestra oficina de viajes en Marrakech y Tánger",
      metaDescription:
        "Habla directamente con nuestros especialistas locales en Marrakech y Tánger para circuitos privados, excursiones y traslados al aeropuerto.",
      heroKicker: "Especialistas locales directos",
      heroTitle: "Contacta con nuestra oficina en Marruecos",
      heroDescription:
        "Comparte tus fechas de viaje, ciudad de llegada e ideas de ruta. Nuestro equipo en Marrakech y Tánger responde en menos de 12 horas con una propuesta clara.",
      heroCta: "Crear viaje a medida",
      formTitle: "Enviar consulta privada",
      directTitle: "Habla directamente con nosotros",
    },
    detail: {
      routeIndex: "Índice de ruta",
      excursionIndex: "Índice de excursión",
      overview: "Resumen",
      highlights: "Destacados",
      roadLog: "Cuaderno de ruta",
      schedule: "Programa",
      coverage: "Incluye / No incluye",
      tariffs: "Tarifas",
      bookRoute: "Reservar ruta",
      bookDayTrip: "Reservar excursión",
      routeMap: "Mapa del recorrido",
      moreDayTrips: "Más excursiones",
      inspectRoadLog: "Ver cuaderno de ruta",
      inspectSchedule: "Ver programa",
      relatedRoutesEyebrow: "Rutas relacionadas",
      relatedRoutesHeading: "Otros circuitos privados por Marruecos",
      moreEscapesEyebrow: "Más escapadas de un día",
      moreEscapesHeading: "Otras excursiones privadas en Marruecos",
    },
    notFound: {
      metaTitle: "Página no encontrada",
      heading: "Esta página no existe",
      body: "Es posible que la página que buscas haya cambiado de ubicación o que el enlace esté desactualizado.",
      backHome: "Volver al inicio",
    },
  },
};
