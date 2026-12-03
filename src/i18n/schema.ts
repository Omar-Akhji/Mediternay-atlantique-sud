import { z } from "astro/zod";

const nonEmpty = z.string().min(1);
const nonEmptyList = z.array(nonEmpty);
const stringRecord = z.record(z.string(), z.string());

const pluralFormsSchema = z.object({ one: nonEmpty, other: nonEmpty, zero: nonEmpty.optional() });

const heroSlideTranslationSchema = z.object({
  alt: nonEmpty,
  ctaLabel: nonEmpty,
  description: nonEmpty,
  destination: nonEmpty,
  eyebrow: nonEmpty,
  subtitle: nonEmpty,
  titleLeft: nonEmpty,
  titleRight: nonEmpty,
});

const siteSchema = z.object({
  defaultDescription: nonEmpty,
  tagline: nonEmpty,
  hoursDisplay: nonEmpty,
});

const navSchema = z.object({
  ariaMain: nonEmpty,
  ariaMobile: nonEmpty,
  ariaLanguageHeader: nonEmpty,
  ariaLanguageHero: nonEmpty,
  ariaLanguageFooter: nonEmpty,
  skipToContent: nonEmpty,
  home: nonEmpty,
  tours: nonEmpty,
  destinations: nonEmpty,
  excursions: nonEmpty,
  customTrip: nonEmpty,
  transfers: nonEmpty,
  contact: nonEmpty,
});

const footerSchema = z.object({
  taglinePrefix: nonEmpty,
  ariaChannels: nonEmpty,
  ariaLegal: nonEmpty,
  columnJourneys: nonEmpty,
  columnRegions: nonEmpty,
  columnAgency: nonEmpty,
  columnContact: nonEmpty,
  allTours: nonEmpty,
  fromMarrakech: nonEmpty,
  fromCasablanca: nonEmpty,
  fromTangier: nonEmpty,
  fromFes: nonEmpty,
  dayTrips: nonEmpty,
  transfersFleet: nonEmpty,
  allDestinations: nonEmpty,
  regionMedNorth: nonEmpty,
  regionChefchaouen: nonEmpty,
  regionImperial: nonEmpty,
  regionMarrakechAtlas: nonEmpty,
  regionSahara: nonEmpty,
  regionAtlanticSouth: nonEmpty,
  planCustomTrip: nonEmpty,
  privacyPolicy: nonEmpty,
  cookiePolicy: nonEmpty,
  termsOfUse: nonEmpty,
  cookiePreferences: nonEmpty,
  whatsappLabel: nonEmpty,
});

const whatsappSchema = z.object({
  floatLabel: nonEmpty,
  floatAria: nonEmpty,
  defaultMessage: nonEmpty,
});

const cookieSchema = z.object({
  bannerAria: nonEmpty,
  bannerTitle: nonEmpty,
  bannerText: nonEmpty,
  acceptAll: nonEmpty,
  necessaryOnly: nonEmpty,
  customize: nonEmpty,
  dialogTitle: nonEmpty,
  dialogIntro: nonEmpty,
  closeAria: nonEmpty,
  strictlyNecessary: nonEmpty,
  strictlyNecessaryDesc: nonEmpty,
  alwaysActive: nonEmpty,
  preferences: nonEmpty,
  preferencesDesc: nonEmpty,
  analytics: nonEmpty,
  analyticsDesc: nonEmpty,
  savePreferences: nonEmpty,
  readPolicy: nonEmpty,
});

const tourFilterSchema = z.object({
  all: nonEmpty,
  ariaFilter: nonEmpty,
  ariaGroup: nonEmpty,
  ariaStatus: nonEmpty,
  buildCustom: nonEmpty,
  days: pluralFormsSchema,
  defaultCta: nonEmpty,
  defaultFootnote: nonEmpty,
  departureLabel: nonEmpty,
  durationLabel: nonEmpty,
  emptyText: nonEmpty,
  fromGuest: nonEmpty,
  nights: pluralFormsSchema,
  regions: stringRecord,
  resetFilters: nonEmpty,
  showingRoutes: pluralFormsSchema,
});

const heroSlidesListSchema = z.array(heroSlideTranslationSchema).min(4);

const heroSchema = z.object({
  ariaSection: nonEmpty,
  ariaControls: nonEmpty,
  ariaSlides: nonEmpty,
  pauseLabel: nonEmpty,
  playLabel: nonEmpty,
  nextSlideAria: nonEmpty,
  exploreTours: nonEmpty,
  scrollDown: nonEmpty,
  slides: heroSlidesListSchema,
});

const trustPillarSchema = z.object({ label: nonEmpty, detail: nonEmpty });

const homeSchema = z.object({
  metaTitle: nonEmpty,
  metaDescription: nonEmpty,
  trustPillars: z.array(trustPillarSchema),
  aboutHeading: nonEmpty,
  aboutLead: nonEmpty,
  aboutBody: nonEmpty,
  explorePrivateTours: nonEmpty,
  contactOurDesk: nonEmpty,
  responsibleHeading: nonEmpty,
  responsibleItems: nonEmptyList,
  regionsHeading: nonEmpty,
  regionsLead: nonEmpty,
  allDestinationGuides: nonEmpty,
  corridorHeading: nonEmpty,
  corridorLead: nonEmpty,
  gatewaysHeading: nonEmpty,
  gatewaysLead: nonEmpty,
  viewFleetTransfers: nonEmpty,
  directPickupTag: nonEmpty,
  circuitsCount: pluralFormsSchema,
  fromCityTemplate: nonEmpty,
  cityRoutesTemplate: nonEmpty,
});

const toursPageSchema = z.object({
  metaTitle: nonEmpty,
  metaDescription: nonEmpty,
  heroKicker: nonEmpty,
  heroTitle: nonEmpty,
  heroDescription: nonEmpty,
  heroCta: nonEmpty,
  gatewaysEyebrow: nonEmpty,
  gatewaysHeading: nonEmpty,
  gatewaysLead: nonEmpty,
  fromCityTemplate: nonEmpty,
  toursFromCityTemplate: nonEmpty,
});

const destinationsPageSchema = z.object({
  metaTitle: nonEmpty,
  metaDescription: nonEmpty,
  heroKicker: nonEmpty,
  heroTitle: nonEmpty,
  heroDescription: nonEmpty,
  heroCta: nonEmpty,
  readRegionalGuide: nonEmpty,
  mapEyebrow: nonEmpty,
  mapHeading: nonEmpty,
});

const excursionsPageSchema = z.object({
  metaTitle: nonEmpty,
  metaDescription: nonEmpty,
  heroKicker: nonEmpty,
  heroTitle: nonEmpty,
  heroDescription: nonEmpty,
  heroCta: nonEmpty,
  listEyebrow: nonEmpty,
  listHeading: nonEmpty,
  listLead: nonEmpty,
  ctaLabel: nonEmpty,
  footnote: nonEmpty,
});

const transfersPageSchema = z.object({
  metaTitle: nonEmpty,
  metaDescription: nonEmpty,
  heroKicker: nonEmpty,
  heroTitle: nonEmpty,
  heroDescription: nonEmpty,
  heroCta: nonEmpty,
  tariffsEyebrow: nonEmpty,
  tariffsHeading: nonEmpty,
  tariffsLead: nonEmpty,
  fleetEyebrow: nonEmpty,
  fleetHeading: nonEmpty,
  quoteEyebrow: nonEmpty,
  quoteHeading: nonEmpty,
});

const customTripPageSchema = z.object({
  metaTitle: nonEmpty,
  metaDescription: nonEmpty,
  heroKicker: nonEmpty,
  heroTitle: nonEmpty,
  heroDescription: nonEmpty,
  heroCta: nonEmpty,
});

const contactPageSchema = z.object({
  metaTitle: nonEmpty,
  metaDescription: nonEmpty,
  heroKicker: nonEmpty,
  heroTitle: nonEmpty,
  heroDescription: nonEmpty,
  heroCta: nonEmpty,
  formTitle: nonEmpty,
  directTitle: nonEmpty,
});

const detailPageSchema = z.object({
  routeIndex: nonEmpty,
  excursionIndex: nonEmpty,
  overview: nonEmpty,
  highlights: nonEmpty,
  roadLog: nonEmpty,
  schedule: nonEmpty,
  coverage: nonEmpty,
  tariffs: nonEmpty,
  faq: nonEmpty,
  bookRoute: nonEmpty,
  bookDayTrip: nonEmpty,
  routeMap: nonEmpty,
  moreDayTrips: nonEmpty,
  inspectRoadLog: nonEmpty,
  inspectSchedule: nonEmpty,
  relatedRoutesEyebrow: nonEmpty,
  relatedRoutesHeading: nonEmpty,
  moreEscapesEyebrow: nonEmpty,
  moreEscapesHeading: nonEmpty,
});

const notFoundPageSchema = z.object({
  metaTitle: nonEmpty,
  heading: nonEmpty,
  body: nonEmpty,
  backHome: nonEmpty,
});

const pagesSchema = z.object({
  tours: toursPageSchema,
  destinations: destinationsPageSchema,
  excursions: excursionsPageSchema,
  transfers: transfersPageSchema,
  customTrip: customTripPageSchema,
  contact: contactPageSchema,
  detail: detailPageSchema,
  notFound: notFoundPageSchema,
});

export const translationDictionarySchema = z.object({
  site: siteSchema,
  nav: navSchema,
  footer: footerSchema,
  whatsapp: whatsappSchema,
  cookie: cookieSchema,
  tourFilter: tourFilterSchema,
  hero: heroSchema,
  home: homeSchema,
  pages: pagesSchema,
});

export type HeroSlideTranslation = z.infer<typeof heroSlideTranslationSchema>;
export type TranslationDictionary = z.infer<typeof translationDictionarySchema>;
