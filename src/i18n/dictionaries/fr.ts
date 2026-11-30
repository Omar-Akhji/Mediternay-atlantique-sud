import type { TranslationDictionary } from "./en.ts";

export const fr: TranslationDictionary = {
  site: {
    defaultDescription:
      "Circuits privés au Maroc du Nord méditerranéen au désert du Sahara et au Sud atlantique, organisés en direct avec nos spécialistes locaux agréés.",
    tagline: "Du Nord méditerranéen au Sahara et au Sud atlantique",
    hoursDisplay: "Tous les jours, 08h00 à 20h00 (GMT+1)",
  },
  nav: {
    ariaMain: "Navigation principale",
    ariaMobile: "Navigation mobile",
    ariaLanguageHeader: "Sélecteur de langue dans l’en-tête",
    ariaLanguageHero: "Sélecteur de langue en haut de page",
    ariaLanguageFooter: "Sélecteur de langue en pied de page",
    skipToContent: "Aller au contenu principal",
    home: "Accueil",
    tours: "Circuits",
    destinations: "Destinations",
    excursions: "Excursions",
    customTrip: "Sur-Mesure",
    transfers: "Transferts",
    contact: "Contact",
  },
  footer: {
    taglinePrefix:
      "Itinéraires privés au Maroc conçus directement sur place avec transport agréé et guides historiens locaux.",
    ariaChannels: "Canaux de contact directs",
    ariaLegal: "Liens légaux et navigation",
    columnJourneys: "Voyages",
    columnRegions: "Régions",
    columnAgency: "Agence & Mentions",
    columnContact: "Bureau de Marrakech",
    allTours: "Tous les circuits Maroc",
    fromMarrakech: "Circuits au départ de Marrakech",
    fromCasablanca: "Circuits au départ de Casablanca",
    fromTangier: "Circuits au départ de Tanger",
    fromFes: "Circuits au départ de Fès",
    dayTrips: "Excursions à la journée",
    transfersFleet: "Transferts privés & flotte",
    allDestinations: "Toutes les destinations",
    regionMedNorth: "Nord méditerranéen",
    regionChefchaouen: "Chefchaouen & Rif",
    regionImperial: "Villes impériales",
    regionMarrakechAtlas: "Marrakech & Haut Atlas",
    regionSahara: "Désert du Sahara",
    regionAtlanticSouth: "Sud atlantique",
    planCustomTrip: "Créer un voyage sur mesure",
    privacyPolicy: "Politique de confidentialité (CNDP)",
    cookiePolicy: "Politique de cookies",
    termsOfUse: "Conditions générales (CGV)",
    cookiePreferences: "Préférences de cookies",
    whatsappLabel: "WhatsApp",
  },
  whatsapp: {
    floatLabel: "Bureau WhatsApp",
    floatAria: "Discuter avec Mediterany Atlantic Sud sur WhatsApp",
    defaultMessage:
      "Bonjour Mediterany Atlantic Sud, je souhaite organiser un voyage privé au Maroc.",
  },
  cookie: {
    bannerAria: "Consentement aux cookies",
    bannerTitle: "Paramètres de cookies et confidentialité",
    bannerText:
      "Nous utilisons des cookies essentiels au fonctionnement des formulaires et des cookies optionnels uniquement avec votre accord conformément à la loi marocaine n° 09-08.",
    acceptAll: "Tout accepter",
    necessaryOnly: "Essentiels uniquement",
    customize: "Personnaliser",
    dialogTitle: "Gérer les préférences de cookies",
    dialogIntro:
      "Choisissez les catégories optionnelles que vous autorisez. Le stockage strictement nécessaire reste actif pour garantir la navigation et vos demandes.",
    closeAria: "Fermer les préférences de cookies",
    strictlyNecessary: "Strictement nécessaires",
    strictlyNecessaryDesc:
      "Indispensables à la navigation, aux formulaires et à la sauvegarde de votre choix.",
    alwaysActive: "Toujours actif",
    preferences: "Préférences",
    preferencesDesc:
      "Mémorise votre langue et vos filtres de recherche de circuits entre deux visites.",
    analytics: "Mesure d’audience",
    analyticsDesc:
      "Nous aide à comprendre quels itinéraires et régions du Maroc intéressent le plus nos visiteurs.",
    savePreferences: "Enregistrer mes choix",
    readPolicy: "Lire la politique de cookies",
  },
  hero: {
    ariaSection: "Destinations phares au Maroc",
    ariaControls: "Contrôles du diaporama",
    ariaSlides: "Diapositives principales",
    pauseLabel: "Mettre en pause le diaporama",
    playLabel: "Reprendre le diaporama",
    nextSlideAria: "Destination suivante",
    exploreTours: "Voir les circuits privés",
    scrollDown: "Défiler pour découvrir",
    slides: [
      {
        eyebrow: "Désert du Sahara",
        titleLeft: "SAHARA",
        titleRight: "DORÉ",
        subtitle: "Dunes d’Erg Chebbi et d’Erg Chigaga",
        description:
          "Franchissez les cols du Haut Atlas en 4x4 privé, dînez sous les étoiles en bivouac berbère tout confort et admirez l’aube sur les dunes.",
        destination: "Désert du Sahara, Merzouga",
        alt: "Coucher de soleil sur les dunes dorées d’Erg Chebbi avec caravane et bivouac de charme",
        ctaLabel: "Créer mon parcours Sahara",
      },
      {
        eyebrow: "Nord méditerranéen",
        titleLeft: "CRIQUES",
        titleRight: "D’AZUR",
        subtitle: "Tanger, Tétouan et Al Hoceïma",
        description:
          "Longez les routes panoramiques de Méditerranée du détroit de Gibraltar aux criques calmes du Rif, entre médinas andalouses et haltes côtières.",
        destination: "Nord méditerranéen, Tanger",
        alt: "Crique turquoise de Méditerranée et falaises calcaires sur la côte nord du Maroc",
        ctaLabel: "Découvrir la côte Nord",
      },
      {
        eyebrow: "Villes impériales",
        titleLeft: "MAROC",
        titleRight: "ROYAL",
        subtitle: "Marrakech, Fès et Haut Atlas",
        description:
          "Séjournez dans des riads restaurés en cèdre et zellige, parcourez les médinas avec des guides historiens agréés et savourez la cuisine de saison.",
        destination: "Marrakech et Haut Atlas",
        alt: "Terrasse ensoleillée d’un riad de Marrakech face aux toits ocre et au Haut Atlas",
        ctaLabel: "Explorer les villes impériales",
      },
      {
        eyebrow: "Sud atlantique",
        titleLeft: "GRAND",
        titleRight: "SUD",
        subtitle: "Essaouira, Legzira et Dakhla",
        description:
          "Descendez vers le sud entre arches océaniques sculptées par le vent, spots de surf de Taghazout, remparts d’Essaouira et lagune turquoise de Dakhla.",
        destination: "Sud atlantique, Legzira et Dakhla",
        alt: "Arche naturelle de grès rouge sur la plage de Legzira au sud atlantique du Maroc",
        ctaLabel: "Explorer le Sud atlantique",
      },
    ],
  },
  home: {
    metaTitle: "Circuits privés au Maroc : Nord, Sahara et Sud",
    metaDescription:
      "Circuits privés au Maroc des criques méditerranéennes de Tanger à Fès, Marrakech et aux dunes d’Erg Chebbi jusqu’à Essaouira, Legzira et Dakhla.",
    trustPillars: [
      {
        label: "Réservation directe sur place",
        detail: "Aucun intermédiaire étranger : conçu et opéré directement depuis le Maroc.",
      },
      {
        label: "Couverture intégrale Nord-Sud",
        detail: "Nord méditerranéen, Rif, Villes impériales, Haut Atlas, Sahara et Sud atlantique.",
      },
      {
        label: "Flotte agréée et guides diplômés",
        detail: "Vans Mercedes, 4x4 Land Cruiser agréés par le Ministère et guides historiens.",
      },
      {
        label: "Rythme 100 % privé et sur mesure",
        detail: "Zéro contrainte de bus collectif : horaires flexibles et riads de charme choisis.",
      },
    ],
    aboutHeading: "Deux mers, des dunes géantes et douze siècles d’artisanat",
    aboutLead:
      "La plupart des agences répètent la même boucle routière. Nous concevons des itinéraires privés à travers tout le Maroc, des criques turquoise de Tanger et Al Hoceïma jusqu’à Fès, aux bivouacs du Sahara et au Sud atlantique d’Essaouira, Legzira et Dakhla.",
    aboutBody:
      "Chaque parcours associe un véhicule 4x4 ou Mercedes agréé par le Ministère du Tourisme à des guides culturels diplômés d’État et des riads restaurés, réservés directement auprès de nos équipes de Marrakech et Tanger à des tarifs transparents en euros.",
    explorePrivateTours: "Découvrir nos circuits privés",
    contactOurDesk: "Contacter notre bureau",
    responsibleHeading: "Nos engagements de voyage responsable",
    responsibleItems: [
      "Partenariats 100 % locaux soutenant les riads familiaux, gîtes amazighs de montagne et coopératives féminines d’argan et de tissage.",
      "Zéro arrêt commercial imposé : chaque étape est choisie pour son histoire, son architecture et les ateliers que vous souhaitez découvrir.",
      "Respect animalier dans le désert et bivouacs solaires à faible empreinte à Erg Chebbi et Erg Chigaga.",
      "Rémunération équitable et couverture sociale complète pour nos chauffeurs, guides officiels et hôtes du désert.",
    ],
    licensingHeading: "Agréments et transparence réglementaire (Maroc)",
    licensingLabels: {
      legalEntity: "Raison sociale",
      ministry: "Ministère du Tourisme",
      activityClass: "Catégorie d’activité",
      registry: "Registre du commerce",
      dataProtection: "Protection des données",
    },
    regionsHeading: "Six univers contrastés dans un seul pays",
    regionsLead:
      "Comparez les microclimats, les meilleures saisons et les parcours privés entre côtes marocaines, sommets de l’Atlas, médinas impériales et océans de sable.",
    allDestinationGuides: "Tous les guides régionaux",
    corridorHeading: "Du détroit de Gibraltar au Sud atlantique",
    corridorLead:
      "La géographie marocaine est vaste. Appuyez-vous sur nos temps de route réels entre Tanger, Chefchaouen, Fès, Merzouga, Marrakech, Essaouira et Dakhla pour préserver un rythme apaisé.",
    gatewaysHeading: "Quatre portes d’entrée au Maroc",
    gatewaysLead:
      "Comparez les transferts aéroport et ferry ainsi que les circuits privés directs au départ de Marrakech, Casablanca, Tanger et Fès.",
    viewFleetTransfers: "Voir la flotte et les transferts",
    directPickupTag: "Accueil direct",
    circuitsCount: { one: "{count} Circuit", other: "{count} Circuits" },
    fromCityTemplate: "Depuis {city}",
    cityRoutesTemplate: "Circuits {city}",
  },
  pages: {
    tours: {
      metaTitle: "Circuits privés au Maroc sur mesure (3 à 12 jours)",
      metaDescription:
        "Parcourez nos circuits privés au Maroc de 3 jours au Sahara jusqu’à 12 jours de la Méditerranée à l’Atlantique. Tarifs directs en euros, 4x4 agréés et riads.",
      heroKicker: "Circuits privés de la côte au Sahara",
      heroTitle: "Circuits privés au Maroc",
      heroDescription:
        "Filtrez nos parcours privés de 3 à 12 jours par ville de départ, région ou style de voyage. Chaque itinéraire est exclusif et s’adapte à vos dates.",
      heroCta: "Créer mon itinéraire",
      gatewaysEyebrow: "Partez dès votre arrivée",
      gatewaysHeading: "Explorer les circuits par ville d’arrivée",
      gatewaysLead:
        "Vol ou ferry Espagne-Tanger déjà réservé ? Démarrez directement depuis votre aéroport ou port d’arrivée avec des étapes calées sur vos horaires.",
      fromCityTemplate: "Depuis {city}",
      toursFromCityTemplate: "Circuits depuis {city}",
    },
    destinations: {
      metaTitle: "Régions et destinations du Maroc : Nord, Atlas, Sahara et Sud",
      metaDescription:
        "Explorez six régions marocaines : Nord méditerranéen, Chefchaouen et Rif, Villes impériales, Marrakech et Haut Atlas, Sahara et Sud atlantique.",
      heroKicker: "Du Nord méditerranéen au Sud atlantique",
      heroTitle: "Six régions du Maroc",
      heroDescription:
        "Des criques turquoise et ruelles bleues du Rif aux médinas impériales, dunes dorées du Sahara et falaises sauvages de l’Atlantique sud.",
      heroCta: "Voir tous les circuits",
      readRegionalGuide: "Lire le guide régional",
      mapEyebrow: "Repères et distances",
      mapHeading: "Comment se relient les régions du Maroc",
    },
    excursions: {
      metaTitle: "Excursions privées à la journée au Maroc : Marrakech, Tanger et Côte",
      metaDescription:
        "Excursions privées d’une journée au Maroc : vallée de l’Ourika, Essaouira, Aït Benhaddou UNESCO, Chefchaouen depuis Tanger, Rabat et arches de Legzira.",
      heroKicker: "Départs à la journée depuis Marrakech, Tanger et la côte",
      heroTitle: "Excursions privées à la journée",
      heroDescription:
        "Peu de temps ou basé dans une seule ville ? Chaque excursion s’effectue en véhicule privé avec horaire flexible et retour à votre riad en fin de journée.",
      heroCta: "Itinéraire sur mesure",
      listEyebrow: "Escapades privées d’un jour",
      listHeading: "Six excursions privées au Maroc",
      listLead:
        "Sélectionnez une escapade ci-dessous pour consulter les temps de trajet, les arrêts clés, les prestations incluses et le tarif privé en euros.",
      ctaLabel: "Voir le détail de l’excursion",
      footnote: "Excursion privée à la journée",
    },
    transfers: {
      metaTitle: "Transferts aéroport privés et flotte avec chauffeur au Maroc",
      metaDescription:
        "Transferts aéroport à tarif fixe et liaisons privées avec chauffeur entre Marrakech, Casablanca, Tanger, Fès, Essaouira et Agadir.",
      heroKicker: "Flotte privée avec chauffeur porte-à-porte",
      heroTitle: "Transferts privés et flotte de tourisme",
      heroDescription:
        "Chauffeurs bilingues agréés à votre accueil aux arrivées de Marrakech, Casablanca, Tanger, Fès et Agadir à bord de Mercedes et Ford Tourneo climatisés.",
      heroCta: "Demander un devis transfert",
      tariffsEyebrow: "Tarifs fixes par véhicule",
      tariffsHeading: "Liaisons aéroport et trajets inter-villes",
      tariffsLead:
        "Tous les tarifs ci-dessous s’entendent par véhicule privé (non par personne) et incluent péages, carburant, assurance passagers et accueil aéroport/port.",
      fleetEyebrow: "Nos véhicules",
      fleetHeading: "Notre flotte complète de tourisme au Maroc",
      quoteEyebrow: "Réserver votre chauffeur",
      quoteHeading: "Demander un devis de transfert privé",
    },
    customTrip: {
      metaTitle: "Concevoir votre voyage privé sur mesure au Maroc",
      metaDescription:
        "Configurez étape par étape votre itinéraire privé au Maroc : régions, rythme, gamme de riads et nombre de voyageurs avec estimation immédiate en euros.",
      heroKicker: "Configurateur d’itinéraire interactif",
      heroTitle: "Composer votre voyage privé au Maroc",
      heroDescription:
        "Sélectionnez les régions marocaines, la durée et le niveau d’hébergement souhaités pour générer un cahier de route clair jour par jour.",
      heroCta: "Voir nos circuits prêts",
    },
    contact: {
      metaTitle: "Contacter notre bureau de voyage à Marrakech et Tanger",
      metaDescription:
        "Échangez directement avec nos spécialistes locaux à Marrakech et Tanger pour vos circuits privés, excursions et transferts aéroport.",
      heroKicker: "Spécialistes locaux en direct",
      heroTitle: "Contacter notre bureau au Maroc",
      heroDescription:
        "Indiquez vos dates, votre ville d’arrivée et vos envies de parcours. Nos équipes de Marrakech et Tanger répondent sous 12 heures avec une proposition détaillée.",
      heroCta: "Créer un voyage sur mesure",
      formTitle: "Envoyer une demande privée",
      directTitle: "Nous joindre directement",
    },
    detail: {
      routeIndex: "Index du parcours",
      excursionIndex: "Index de l’excursion",
      overview: "Présentation",
      highlights: "Points forts",
      roadLog: "Carnet de route",
      schedule: "Programme",
      coverage: "Inclus & Exclus",
      tariffs: "Tarifs",
      bookRoute: "Réserver ce circuit",
      bookDayTrip: "Réserver l’excursion",
      routeMap: "Carte du parcours",
      moreDayTrips: "Autres excursions",
      inspectRoadLog: "Voir le carnet de route",
      inspectSchedule: "Voir le programme",
      relatedRoutesEyebrow: "Autres itinéraires",
      relatedRoutesHeading: "Autres circuits privés au Maroc",
      moreEscapesEyebrow: "Autres escapades d’un jour",
      moreEscapesHeading: "Autres excursions privées au Maroc",
    },
    notFound: {
      metaTitle: "Page introuvable",
      heading: "Cette page n’existe pas",
      body: "La page que vous recherchez a peut-être été déplacée ou le lien suivi n’est plus à jour.",
      backHome: "Retour à l’accueil",
    },
  },
};
