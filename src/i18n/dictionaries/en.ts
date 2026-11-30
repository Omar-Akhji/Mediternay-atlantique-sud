export interface HeroSlideTranslation {
  readonly alt: string;
  readonly ctaLabel: string;
  readonly description: string;
  readonly destination: string;
  readonly eyebrow: string;
  readonly subtitle: string;
  readonly titleLeft: string;
  readonly titleRight: string;
}

export interface TranslationDictionary {
  readonly site: {
    readonly defaultDescription: string;
    readonly tagline: string;
    readonly hoursDisplay: string;
  };
  readonly nav: {
    readonly ariaMain: string;
    readonly ariaMobile: string;
    readonly ariaLanguageHeader: string;
    readonly ariaLanguageHero: string;
    readonly ariaLanguageFooter: string;
    readonly skipToContent: string;
    readonly home: string;
    readonly tours: string;
    readonly destinations: string;
    readonly excursions: string;
    readonly customTrip: string;
    readonly transfers: string;
    readonly contact: string;
  };
  readonly footer: {
    readonly taglinePrefix: string;
    readonly ariaChannels: string;
    readonly ariaLegal: string;
    readonly columnJourneys: string;
    readonly columnRegions: string;
    readonly columnAgency: string;
    readonly columnContact: string;
    readonly allTours: string;
    readonly fromMarrakech: string;
    readonly fromCasablanca: string;
    readonly fromTangier: string;
    readonly fromFes: string;
    readonly dayTrips: string;
    readonly transfersFleet: string;
    readonly allDestinations: string;
    readonly regionMedNorth: string;
    readonly regionChefchaouen: string;
    readonly regionImperial: string;
    readonly regionMarrakechAtlas: string;
    readonly regionSahara: string;
    readonly regionAtlanticSouth: string;
    readonly planCustomTrip: string;
    readonly privacyPolicy: string;
    readonly cookiePolicy: string;
    readonly termsOfUse: string;
    readonly cookiePreferences: string;
    readonly whatsappLabel: string;
  };
  readonly whatsapp: {
    readonly floatLabel: string;
    readonly floatAria: string;
    readonly defaultMessage: string;
  };
  readonly cookie: {
    readonly bannerAria: string;
    readonly bannerTitle: string;
    readonly bannerText: string;
    readonly acceptAll: string;
    readonly necessaryOnly: string;
    readonly customize: string;
    readonly dialogTitle: string;
    readonly dialogIntro: string;
    readonly closeAria: string;
    readonly strictlyNecessary: string;
    readonly strictlyNecessaryDesc: string;
    readonly alwaysActive: string;
    readonly preferences: string;
    readonly preferencesDesc: string;
    readonly analytics: string;
    readonly analyticsDesc: string;
    readonly savePreferences: string;
    readonly readPolicy: string;
  };
  readonly hero: {
    readonly ariaSection: string;
    readonly ariaControls: string;
    readonly ariaSlides: string;
    readonly pauseLabel: string;
    readonly playLabel: string;
    readonly nextSlideAria: string;
    readonly exploreTours: string;
    readonly scrollDown: string;
    readonly slides: readonly [
      HeroSlideTranslation,
      HeroSlideTranslation,
      HeroSlideTranslation,
      HeroSlideTranslation,
    ];
  };
  readonly home: {
    readonly metaTitle: string;
    readonly metaDescription: string;
    readonly trustPillars: readonly { readonly label: string; readonly detail: string }[];
    readonly aboutHeading: string;
    readonly aboutLead: string;
    readonly aboutBody: string;
    readonly explorePrivateTours: string;
    readonly contactOurDesk: string;
    readonly responsibleHeading: string;
    readonly responsibleItems: readonly string[];
    readonly licensingHeading: string;
    readonly licensingLabels: {
      readonly legalEntity: string;
      readonly ministry: string;
      readonly activityClass: string;
      readonly registry: string;
      readonly dataProtection: string;
    };
    readonly regionsHeading: string;
    readonly regionsLead: string;
    readonly allDestinationGuides: string;
    readonly corridorHeading: string;
    readonly corridorLead: string;
    readonly gatewaysHeading: string;
    readonly gatewaysLead: string;
    readonly viewFleetTransfers: string;
    readonly directPickupTag: string;
    readonly circuitsCount: { readonly one: string; readonly other: string };
    readonly fromCityTemplate: string;
    readonly cityRoutesTemplate: string;
  };
  readonly pages: {
    readonly tours: {
      readonly metaTitle: string;
      readonly metaDescription: string;
      readonly heroKicker: string;
      readonly heroTitle: string;
      readonly heroDescription: string;
      readonly heroCta: string;
      readonly gatewaysEyebrow: string;
      readonly gatewaysHeading: string;
      readonly gatewaysLead: string;
      readonly fromCityTemplate: string;
      readonly toursFromCityTemplate: string;
    };
    readonly destinations: {
      readonly metaTitle: string;
      readonly metaDescription: string;
      readonly heroKicker: string;
      readonly heroTitle: string;
      readonly heroDescription: string;
      readonly heroCta: string;
      readonly readRegionalGuide: string;
      readonly mapEyebrow: string;
      readonly mapHeading: string;
    };
    readonly excursions: {
      readonly metaTitle: string;
      readonly metaDescription: string;
      readonly heroKicker: string;
      readonly heroTitle: string;
      readonly heroDescription: string;
      readonly heroCta: string;
      readonly listEyebrow: string;
      readonly listHeading: string;
      readonly listLead: string;
      readonly ctaLabel: string;
      readonly footnote: string;
    };
    readonly transfers: {
      readonly metaTitle: string;
      readonly metaDescription: string;
      readonly heroKicker: string;
      readonly heroTitle: string;
      readonly heroDescription: string;
      readonly heroCta: string;
      readonly tariffsEyebrow: string;
      readonly tariffsHeading: string;
      readonly tariffsLead: string;
      readonly fleetEyebrow: string;
      readonly fleetHeading: string;
      readonly quoteEyebrow: string;
      readonly quoteHeading: string;
    };
    readonly customTrip: {
      readonly metaTitle: string;
      readonly metaDescription: string;
      readonly heroKicker: string;
      readonly heroTitle: string;
      readonly heroDescription: string;
      readonly heroCta: string;
    };
    readonly contact: {
      readonly metaTitle: string;
      readonly metaDescription: string;
      readonly heroKicker: string;
      readonly heroTitle: string;
      readonly heroDescription: string;
      readonly heroCta: string;
      readonly formTitle: string;
      readonly directTitle: string;
    };
    readonly detail: {
      readonly routeIndex: string;
      readonly excursionIndex: string;
      readonly overview: string;
      readonly highlights: string;
      readonly roadLog: string;
      readonly schedule: string;
      readonly coverage: string;
      readonly tariffs: string;
      readonly bookRoute: string;
      readonly bookDayTrip: string;
      readonly routeMap: string;
      readonly moreDayTrips: string;
      readonly inspectRoadLog: string;
      readonly inspectSchedule: string;
      readonly relatedRoutesEyebrow: string;
      readonly relatedRoutesHeading: string;
      readonly moreEscapesEyebrow: string;
      readonly moreEscapesHeading: string;
    };
    readonly notFound: {
      readonly metaTitle: string;
      readonly heading: string;
      readonly body: string;
      readonly backHome: string;
    };
  };
}

export const en: TranslationDictionary = {
  site: {
    defaultDescription:
      "Private Morocco tours from the Mediterranean North to the Sahara Desert and Atlantic South, planned directly with licensed local Moroccan specialists.",
    tagline: "From the Mediterranean North to the Sahara & Atlantic South",
    hoursDisplay: "Daily, 08:00 to 20:00 (GMT+1)",
  },
  nav: {
    ariaMain: "Main navigation",
    ariaMobile: "Mobile navigation",
    ariaLanguageHeader: "Header language switcher",
    ariaLanguageHero: "Hero language switcher",
    ariaLanguageFooter: "Footer language switcher",
    skipToContent: "Skip to content",
    home: "Home",
    tours: "Tours",
    destinations: "Destinations",
    excursions: "Excursions",
    customTrip: "Custom Trip",
    transfers: "Transfers",
    contact: "Contact",
  },
  footer: {
    taglinePrefix:
      "Private Morocco routes designed directly on the ground with licensed transport and local historians.",
    ariaChannels: "Direct contact channels",
    ariaLegal: "Legal and site links",
    columnJourneys: "Journeys",
    columnRegions: "Regions",
    columnAgency: "Agency & Legal",
    columnContact: "Marrakech Desk",
    allTours: "All Morocco Tours",
    fromMarrakech: "Tours from Marrakech",
    fromCasablanca: "Tours from Casablanca",
    fromTangier: "Tours from Tangier",
    fromFes: "Tours from Fes",
    dayTrips: "Day Trips & Excursions",
    transfersFleet: "Private Transfers & Fleet",
    allDestinations: "All Destinations",
    regionMedNorth: "Mediterranean North",
    regionChefchaouen: "Chefchaouen & Rif",
    regionImperial: "Imperial Cities",
    regionMarrakechAtlas: "Marrakech & High Atlas",
    regionSahara: "Sahara Desert",
    regionAtlanticSouth: "Atlantic South",
    planCustomTrip: "Plan a Custom Trip",
    privacyPolicy: "Privacy Policy (CNDP)",
    cookiePolicy: "Cookie Policy",
    termsOfUse: "Terms of Use & CGV",
    cookiePreferences: "Cookie Preferences",
    whatsappLabel: "WhatsApp",
  },
  whatsapp: {
    floatLabel: "WhatsApp Desk",
    floatAria: "Chat with Mediterany Atlantic Sud on WhatsApp",
    defaultMessage:
      "Hello Mediterany Atlantic Sud, I would like to plan a private journey in Morocco.",
  },
  cookie: {
    bannerAria: "Cookie consent",
    bannerTitle: "Cookie & privacy settings",
    bannerText:
      "We use essential cookies to keep inquiry drafts working and optional cookies only with your explicit consent under Moroccan Law No. 09-08.",
    acceptAll: "Accept all",
    necessaryOnly: "Essential only",
    customize: "Customize",
    dialogTitle: "Manage cookie preferences",
    dialogIntro:
      "Choose which optional storage categories you allow. Strictly necessary storage stays enabled so booking forms and navigation work reliably.",
    closeAria: "Close cookie preferences",
    strictlyNecessary: "Strictly necessary",
    strictlyNecessaryDesc:
      "Required for core site navigation, form state, and saving your consent preference.",
    alwaysActive: "Always active",
    preferences: "Preferences",
    preferencesDesc: "Remembers your selected language and trip-planner filters between visits.",
    analytics: "Measurement",
    analyticsDesc: "Helps us understand which Moroccan routes and regions visitors inspect most.",
    savePreferences: "Save preferences",
    readPolicy: "Read Cookie Policy",
  },
  hero: {
    ariaSection: "Featured Morocco destinations",
    ariaControls: "Slide controls",
    ariaSlides: "Hero slides",
    pauseLabel: "Pause slideshow",
    playLabel: "Resume slideshow",
    nextSlideAria: "Next destination slide",
    exploreTours: "Explore Private Tours",
    scrollDown: "Scroll to discover",
    slides: [
      {
        eyebrow: "Sahara Desert",
        titleLeft: "GOLDEN",
        titleRight: "SAHARA",
        subtitle: "Erg Chebbi & Erg Chigaga Dunes",
        description:
          "Cross the High Atlas passes by private 4x4, dine beneath star-filled skies in en-suite Berber desert camps, and wake to rose-gold sunrise ridges.",
        destination: "Sahara Desert, Merzouga",
        alt: "Sunset over golden Erg Chebbi Sahara sand dunes with camel caravan and luxury camp",
        ctaLabel: "Plan Sahara Route",
      },
      {
        eyebrow: "Mediterranean North",
        titleLeft: "AZURE",
        titleRight: "COVES",
        subtitle: "Tangier, Tetouan & Al Hoceima",
        description:
          "Follow cliff-hugging Mediterranean roads from the Strait of Gibraltar to quiet Rif coves, Andalusian medinas, and coastal stays.",
        destination: "Mediterranean North, Tangier",
        alt: "Turquoise Mediterranean cove and limestone cliffs along northern Morocco coast",
        ctaLabel: "Plan Northern Coast",
      },
      {
        eyebrow: "Imperial Cities",
        titleLeft: "ROYAL",
        titleRight: "MOROCCO",
        subtitle: "Marrakech, Fes & High Atlas",
        description:
          "Stay in restored cedar-and-zellige riads, walk historic medinas with state-licensed cultural historians, and sample seasonal Moroccan dishes.",
        destination: "Marrakech & High Atlas",
        alt: "Sunlit Marrakech luxury riad terrace overlooking terracotta roofs and High Atlas peaks",
        ctaLabel: "Plan Imperial Route",
      },
      {
        eyebrow: "Atlantic South",
        titleLeft: "WILD",
        titleRight: "SOUTH",
        subtitle: "Essaouira, Legzira & Dakhla",
        description:
          "Drive south along wind-carved sea arches, Taghazout surf breaks, Essaouira ramparts, and the turquoise lagoon where the Sahara meets the ocean.",
        destination: "Atlantic South, Legzira & Dakhla",
        alt: "Red sandstone natural sea arch at Legzira Beach along Morocco southern Atlantic coast",
        ctaLabel: "Plan Atlantic South",
      },
    ],
  },
  home: {
    metaTitle: "Private Morocco Tours: North to Sahara & South",
    metaDescription:
      "Private Morocco tours from Tangier’s Mediterranean coves through Fes, Marrakech, and Erg Chebbi Sahara dunes down to Essaouira, Legzira, and Dakhla.",
    trustPillars: [
      {
        label: "Book Direct with Local Specialists",
        detail: "Zero international broker markup — planned and operated directly from Morocco.",
      },
      {
        label: "Full North-to-South Coverage",
        detail:
          "Mediterranean North, Rif, Imperial Cities, High Atlas, Sahara, and Atlantic South.",
      },
      {
        label: "Licensed Fleet & Certified Guides",
        detail: "Ministry-licensed Mercedes vans, 4x4 Land Cruisers, and accredited historians.",
      },
      {
        label: "100% Tailored Private Pace",
        detail: "No rushed bus schedules; flexible departure hours and handpicked boutique riads.",
      },
    ],
    aboutHeading: "Two seas, towering dunes & twelve centuries of craft",
    aboutLead:
      "Most operators recycle a single highway loop. We design private routes spanning all of Morocco, from the turquoise Mediterranean coves of Tangier and Al Hoceima to medieval Fes, starlit Sahara camps, and the wild Atlantic South of Essaouira, Legzira, and Dakhla.",
    aboutBody:
      "Every itinerary pairs Ministry-licensed 4x4 or Mercedes transport with state-certified cultural historians and restored courtyard riads, booked directly with our Marrakech and Tangier specialists for transparent EUR pricing and zero middleman markup.",
    explorePrivateTours: "Explore Private Tours",
    contactOurDesk: "Contact Our Desk",
    responsibleHeading: "Our Responsible Travel Standards",
    responsibleItems: [
      "100% direct local partnerships supporting family-owned riads, Amazigh mountain lodges, and women’s argan & weaving cooperatives.",
      "Zero commission-trap souvenir detours: every stop is chosen for local history, architecture, and workshops you want to visit.",
      "Ethical camel care and low-impact solar-powered desert camps in Erg Chebbi and Erg Chigaga.",
      "Fair compensation and full social coverage for our drivers, state-certified guides, and desert hosts.",
    ],
    licensingHeading: "Licensing & Regulatory Transparency (Morocco)",
    licensingLabels: {
      legalEntity: "Legal Entity",
      ministry: "Ministry of Tourism",
      activityClass: "Activity Class",
      registry: "Commercial Registry",
      dataProtection: "Data Protection",
    },
    regionsHeading: "Six contrasting worlds in one country",
    regionsLead:
      "Compare microclimates, best travel months, and private routes across Morocco’s coasts, mountains, imperial medinas, and Sahara sand seas.",
    allDestinationGuides: "All Destination Guides",
    corridorHeading: "From the Mediterranean Strait to the Atlantic South",
    corridorLead:
      "Morocco’s geography is vast. Use our corridor benchmarks to understand real driving durations between Tangier, Chefchaouen, Fes, Merzouga, Marrakech, Essaouira, and Dakhla so your trip stays unhurried.",
    gatewaysHeading: "Four Moroccan arrival gateways",
    gatewaysLead:
      "Compare airport and ferry pickup logistics plus direct private routes leaving Marrakech, Casablanca, Tangier, and Fes.",
    viewFleetTransfers: "View Fleet & Transfers",
    directPickupTag: "Direct Pickup",
    circuitsCount: { one: "{count} Circuit", other: "{count} Circuits" },
    fromCityTemplate: "From {city}",
    cityRoutesTemplate: "{city} Routes",
  },
  pages: {
    tours: {
      metaTitle: "Private Morocco Tours & Tailor-Made Circuits (3 to 12 Days)",
      metaDescription:
        "Browse private Morocco tours from 3-day Sahara loops to 12-day Mediterranean-to-Atlantic circuits. Direct local EUR pricing, licensed 4x4s, and boutique riads.",
      heroKicker: "Private circuits from coast to Sahara",
      heroTitle: "Private Morocco tours",
      heroDescription:
        "Filter our 3-to-12 day private circuits by departure city, region, or travel style. Every route is fully private and adapts to your dates.",
      heroCta: "Design Custom Route",
      gatewaysEyebrow: "Start Where You Land",
      gatewaysHeading: "Browse tours by Moroccan departure gateway",
      gatewaysLead:
        "Already booked flights or a Spain-to-Tangier ferry? Start directly from your arrival airport or port with routes timed to your landing.",
      fromCityTemplate: "From {city}",
      toursFromCityTemplate: "Tours from {city}",
    },
    destinations: {
      metaTitle: "Morocco Regions & Destinations: North Coast, Atlas, Sahara & South",
      metaDescription:
        "Explore six Moroccan regions: Mediterranean North, Chefchaouen & Rif, Imperial Cities, Marrakech & High Atlas, Sahara Desert, and Atlantic South.",
      heroKicker: "Mediterranean North to Atlantic South",
      heroTitle: "Six regions of Morocco",
      heroDescription:
        "From calm turquoise coves and cobalt Rif mountain alleys to medieval imperial medinas, golden Sahara sand seas, and wild southern ocean cliffs.",
      heroCta: "Explore All Tours",
      readRegionalGuide: "Read Regional Guide",
      mapEyebrow: "Orientation & Distances",
      mapHeading: "How Morocco’s regions connect",
    },
    excursions: {
      metaTitle: "Private Morocco Day Trips & Excursions: Marrakech, Tangier & Coast",
      metaDescription:
        "Private single-day Moroccan excursions: Ourika High Atlas, Essaouira ramparts, UNESCO Ait Benhaddou, Chefchaouen from Tangier, Rabat from Casablanca, and Legzira sea arches.",
      heroKicker: "Single-day departures from Marrakech, Tangier, and the coast",
      heroTitle: "Private Morocco day trips",
      heroDescription:
        "Short on time or anchored in one city? Every excursion operates with a private vehicle and flexible departure time, returning comfortably to your riad by evening.",
      heroCta: "Custom Itinerary",
      listEyebrow: "Private Single-Day Routes",
      listHeading: "Six private Moroccan day trips",
      listLead:
        "Select any route below to inspect full driving pacing, stop highlights, inclusions, and live group pricing in EUR.",
      ctaLabel: "View Day Trip Details",
      footnote: "Private day trip",
    },
    transfers: {
      metaTitle: "Private Morocco Airport Transfers & Chauffeur Fleet",
      metaDescription:
        "Fixed-rate private airport transfers and inter-city chauffeur corridors across Marrakech, Casablanca, Tangier, Fes, Essaouira, and Agadir.",
      heroKicker: "Door-to-door chauffeur fleet",
      heroTitle: "Private transfers & touring fleet",
      heroDescription:
        "Licensed bilingual drivers meeting you at arrivals across Marrakech, Casablanca, Tangier, Fes, and Agadir in modern air-conditioned Mercedes and Ford Tourneo vehicles.",
      heroCta: "Request Transfer Quote",
      tariffsEyebrow: "Fixed Per-Vehicle Tariffs",
      tariffsHeading: "Popular inter-city & airport corridors",
      tariffsLead:
        "All rates below are per private vehicle (not per person) and include highway tolls, fuel, passenger insurance, and airport/ferry meet-and-greet.",
      fleetEyebrow: "Our Vehicles",
      fleetHeading: "Full Moroccan touring fleet",
      quoteEyebrow: "Reserve Your Driver",
      quoteHeading: "Request a private transfer quote",
    },
    customTrip: {
      metaTitle: "Design Your Custom Private Morocco Itinerary",
      metaDescription:
        "Configure your ideal private Morocco route step by step: choose regions, pacing, riad tier, and travelers for an instant EUR estimate.",
      heroKicker: "Interactive route designer",
      heroTitle: "Plan your private Morocco trip",
      heroDescription:
        "Select the Moroccan regions, trip length, and accommodation tier that fit your group to generate a transparent day-by-day route brief.",
      heroCta: "Browse Ready Circuits",
    },
    contact: {
      metaTitle: "Contact Our Marrakech & Tangier Travel Desk",
      metaDescription:
        "Speak directly with our local Moroccan route specialists in Marrakech and Tangier for private tours, excursions, and airport transfers.",
      heroKicker: "Direct local specialists",
      heroTitle: "Contact our Morocco desk",
      heroDescription:
        "Share your travel dates, arrival city, and route ideas. Our Marrakech and Tangier specialists reply within 12 hours with a clear proposal.",
      heroCta: "Build Custom Trip",
      formTitle: "Send a Private Inquiry",
      directTitle: "Speak with us directly",
    },
    detail: {
      routeIndex: "Route index",
      excursionIndex: "Excursion index",
      overview: "Overview",
      highlights: "Highlights",
      roadLog: "Road Log",
      schedule: "Schedule",
      coverage: "Coverage",
      tariffs: "Tariffs",
      bookRoute: "Book Route",
      bookDayTrip: "Book Day Trip",
      routeMap: "Route Map",
      moreDayTrips: "More Day Trips",
      inspectRoadLog: "Inspect Road Log",
      inspectSchedule: "Inspect Schedule",
      relatedRoutesEyebrow: "Related Routes",
      relatedRoutesHeading: "Other private Morocco routes",
      moreEscapesEyebrow: "More Single-Day Escapes",
      moreEscapesHeading: "Other private excursions across Morocco",
    },
    notFound: {
      metaTitle: "Page not found",
      heading: "This page doesn’t exist",
      body: "The page you’re looking for may have moved, or the link that brought you here might be out of date.",
      backHome: "Back to home",
    },
  },
};
