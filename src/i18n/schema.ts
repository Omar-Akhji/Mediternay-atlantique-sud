import { z } from "astro/zod";

const nonEmpty = z.string().min(1);
const nonEmptyList = z.array(nonEmpty);
const stringRecord = z.record(z.string(), z.string());

const pluralFormsSchema = z.object({
  few: nonEmpty.optional(),
  many: nonEmpty.optional(),
  one: nonEmpty,
  other: nonEmpty,
  two: nonEmpty.optional(),
  zero: nonEmpty.optional(),
});

const heroSlideTranslationSchema = z.object({
  id: nonEmpty,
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
  breadcrumbAria: nonEmpty,
  skipToContent: nonEmpty,
  home: nonEmpty,
  tours: nonEmpty,
  destinations: nonEmpty,
  excursions: nonEmpty,
  customTrip: nonEmpty,
  transfers: nonEmpty,
  blog: nonEmpty,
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
  travelBlog: nonEmpty,
  about: nonEmpty,
  preFooterEyebrow: nonEmpty,
  preFooterHeading: nonEmpty,
  preFooterCta: nonEmpty,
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
  liveSummaryEmpty: nonEmpty,
  liveSummarySaved: nonEmpty,
  statusOn: nonEmpty,
  statusOff: nonEmpty,
  statusStorageError: nonEmpty,
  announceAll: nonEmpty,
  announceEssential: nonEmpty,
  announceSaved: nonEmpty,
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
  bookingLoadError: nonEmpty,
  bookingLoadFallbackLink: nonEmpty,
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
  gatewayAlts: z.object({
    marrakech: nonEmpty,
    casablanca: nonEmpty,
    tangier: nonEmpty,
    fes: nonEmpty,
  }),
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
  heroImageAlt: nonEmpty,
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

const blogPageSchema = z.object({
  metaTitle: nonEmpty,
  metaDescription: nonEmpty,
  heroKicker: nonEmpty,
  heroTitle: nonEmpty,
  heroDescription: nonEmpty,
  heroCta: nonEmpty,
  catalogEyebrow: nonEmpty,
  catalogHeading: nonEmpty,
  catalogLead: nonEmpty,
  filterAria: nonEmpty,
  filterAll: nonEmpty,
  filterReset: nonEmpty,
  emptyText: nonEmpty,
  showingGuides: pluralFormsSchema,
  readTimeTemplate: nonEmpty,
  landmarksCount: pluralFormsSchema,
  labelBestTime: nonEmpty,
  labelGettingThere: nonEmpty,
  labelLocalNote: nonEmpty,
  labelTopSights: nonEmpty,
  labelCoordinates: nonEmpty,
  labelRegion: nonEmpty,
  leadBadge: nonEmpty,
  allGuidesCta: nonEmpty,
  relatedEyebrow: nonEmpty,
  relatedHeading: nonEmpty,
  tocTitle: nonEmpty,
  exploreRegionCta: nonEmpty,
  planJourneyEyebrow: nonEmpty,
  planJourneyHeading: nonEmpty,
  planJourneyLead: nonEmpty,
  planJourneyCta: nonEmpty,
  tableColAttraction: nonEmpty,
  tableColDetails: nonEmpty,
  tableColTopic: nonEmpty,
  tableColGuidance: nonEmpty,
  categories: stringRecord,
});

const pagesSchema = z.object({
  tours: toursPageSchema,
  destinations: destinationsPageSchema,
  excursions: excursionsPageSchema,
  transfers: transfersPageSchema,
  customTrip: customTripPageSchema,
  blog: blogPageSchema,
  contact: contactPageSchema,
  detail: detailPageSchema,
  notFound: notFoundPageSchema,
});

const bookingModalSchema = z.object({
  closeAria: nonEmpty,
  copied: nonEmpty,
  copyBrief: nonEmpty,
  copyFailed: nonEmpty,
  datesLabel: nonEmpty,
  editDetails: nonEmpty,
  emailLabel: nonEmpty,
  emailPlaceholder: nonEmpty,
  errDate: nonEmpty,
  errEmail: nonEmpty,
  errName: nonEmpty,
  fullNameLabel: nonEmpty,
  fullNamePlaceholder: nonEmpty,
  headerTitle: nonEmpty,
  notesLabel: nonEmpty,
  notesPlaceholder: nonEmpty,
  openEmail: nonEmpty,
  personalLegend: nonEmpty,
  phoneLabel: nonEmpty,
  readyDescTemplate: nonEmpty,
  readyStatusTemplate: nonEmpty,
  readyTitle: nonEmpty,
  requiredTitle: nonEmpty,
  submitLabel: nonEmpty,
  travelersCount: pluralFormsSchema,
  travelersLabel: nonEmpty,
  tripLegend: nonEmpty,
});

const bookingAsideSchema = z.object({
  heading: nonEmpty,
  scoreLabel: nonEmpty,
  scoreSub: nonEmpty,
  copy: nonEmpty,
  perks: nonEmptyList.min(3),
});

const contactDeskSchema = z.object({
  asideCopy: nonEmpty,
  callDesk: nonEmpty,
  deskHours: nonEmpty,
  emailLabel: nonEmpty,
  emailPlaceholder: nonEmpty,
  fullNameLabel: nonEmpty,
  fullNamePlaceholder: nonEmpty,
  inquiryLegend: nonEmpty,
  messageLabel: nonEmpty,
  messagePlaceholder: nonEmpty,
  officeDetails: nonEmpty,
  personalLegend: nonEmpty,
  phoneLabel: nonEmpty,
  requiredTitle: nonEmpty,
  responseLabel: nonEmpty,
  responseValue: nonEmpty,
  routesLabel: nonEmpty,
  routesValue: nonEmpty,
  selectTopic: nonEmpty,
  submitLabel: nonEmpty,
  topicLabel: nonEmpty,
  topics: nonEmptyList.min(1),
});

const fleetShowcaseSchema = z.object({
  eyebrow: nonEmpty,
  tabsAria: nonEmpty,
  stageFront: nonEmpty,
  stageSide: nonEmpty,
  stageCabin: nonEmpty,
  viewFront: nonEmpty,
  viewSide: nonEmpty,
  viewCabin: nonEmpty,
  scrollHint: nonEmpty,
  stage2Title: nonEmpty,
  stage3Title: nonEmpty,
  reserveCta: nonEmpty,
});

const formUiSchema = z.object({
  copied: nonEmpty,
  copyBrief: nonEmpty,
  copyFailed: nonEmpty,
  editDetails: nonEmpty,
  errorFallback: nonEmpty,
  openEmail: nonEmpty,
  successFallback: nonEmpty,
});

const datePickerSchema = z.object({
  placeholder: nonEmpty,
  dialogAria: nonEmpty,
  closeAria: nonEmpty,
  mobileTitle: nonEmpty,
  startDateLabel: nonEmpty,
  endDateLabel: nonEmpty,
  prevMonthAria: nonEmpty,
  nextMonthAria: nonEmpty,
  clearLabel: nonEmpty,
  saveLabel: nonEmpty,
  nightsCount: pluralFormsSchema,
});

const tripWizardSchema = z.object({
  stepLabels: nonEmptyList.length(4),
  step1Legend: nonEmpty,
  step2Legend: nonEmpty,
  step3Legend: nonEmpty,
  step4Legend: nonEmpty,
  backLabel: nonEmpty,
  continueLabel: nonEmpty,
  submitLabel: nonEmpty,
  summaryTitle: nonEmpty,
  emailBriefCta: nonEmpty,
  phoneLabel: nonEmpty,
  openEmailCta: nonEmpty,
  copyBriefLabel: nonEmpty,
  copiedLabel: nonEmpty,
  copyFailed: nonEmpty,
  editRouteLabel: nonEmpty,
  flexibleDates: nonEmpty,
  errName: nonEmpty,
  errEmail: nonEmpty,
  daysCount: pluralFormsSchema,
  travelersCount: pluralFormsSchema,
});

const faqItemTranslationSchema = z.object({ question: nonEmpty, answer: nonEmpty });

const faqCategoryTranslationSchema = z.object({
  id: nonEmpty,
  title: nonEmpty,
  items: z.array(faqItemTranslationSchema).min(1),
});

const reviewStandardTranslationSchema = z.object({
  id: nonEmpty,
  label: nonEmpty,
  title: nonEmpty,
  detail: nonEmpty,
});

const desertComparisonSchema = z.object({
  caption: nonEmpty,
  ctaAgafay: nonEmpty,
  ctaChigaga: nonEmpty,
  ctaMerzouga: nonEmpty,
  eyebrow: nonEmpty,
  headers: nonEmptyList.length(6),
  heading: nonEmpty,
  lead: nonEmpty,
  rows: z.array(nonEmptyList.length(6)).length(3),
});

const faqPageSchema = z.object({
  breadcrumb: nonEmpty,
  categories: z.array(faqCategoryTranslationSchema).min(3),
  ctaContact: nonEmpty,
  ctaTours: nonEmpty,
  description: nonEmpty,
  kicker: nonEmpty,
  metaDescription: nonEmpty,
  metaTitle: nonEmpty,
  nextHeading: nonEmpty,
  nextLead: nonEmpty,
  title: nonEmpty,
});

const aboutPageSchema = z.object({
  breadcrumb: nonEmpty,
  ctaContact: nonEmpty,
  ctaFaq: nonEmpty,
  ctaTours: nonEmpty,
  description: nonEmpty,
  howEyebrow: nonEmpty,
  howHeading: nonEmpty,
  howParagraphs: nonEmptyList.min(2),
  kicker: nonEmpty,
  metaDescription: nonEmpty,
  metaTitle: nonEmpty,
  methodEyebrow: nonEmpty,
  methodHeading: nonEmpty,
  methodItems: nonEmptyList.min(3),
  methodParagraphs: nonEmptyList.min(2),
  operatorCaption: nonEmpty,
  operatorEyebrow: nonEmpty,
  operatorHeaders: nonEmptyList.length(2),
  operatorHeading: nonEmpty,
  operatorLabels: z.object({
    category: nonEmpty,
    dataProtection: nonEmpty,
    entity: nonEmpty,
    headquarters: nonEmpty,
    hours: nonEmpty,
    languages: nonEmpty,
    license: nonEmpty,
    register: nonEmpty,
  }),
  operatorValues: z.object({ hours: nonEmpty, languages: nonEmpty }),
  reviewStandards: z.array(reviewStandardTranslationSchema).min(3),
  standardsHeading: nonEmpty,
  title: nonEmpty,
});

const transfersFormSchema = z.object({
  cardEyebrow: nonEmpty,
  cardHeading: nonEmpty,
  cardText: nonEmpty,
  corridorLabel: nonEmpty,
  dateLabel: nonEmpty,
  emailLabel: nonEmpty,
  headers: nonEmptyList.length(5),
  nameLabel: nonEmpty,
  notesLabel: nonEmpty,
  notesPlaceholder: nonEmpty,
  otherRoute: nonEmpty,
  phoneLabel: nonEmpty,
  quoteIntro: nonEmpty,
  submitLabel: nonEmpty,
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
  bookingModal: bookingModalSchema,
  bookingAside: bookingAsideSchema,
  contactDesk: contactDeskSchema,
  fleetShowcase: fleetShowcaseSchema,
  formUi: formUiSchema,
  datePicker: datePickerSchema,
  tripWizard: tripWizardSchema,
  faqPage: faqPageSchema,
  aboutPage: aboutPageSchema,
  desertComparison: desertComparisonSchema,
  transfersForm: transfersFormSchema,
});

export type HeroSlideTranslation = z.infer<typeof heroSlideTranslationSchema>;
export type TranslationDictionary = z.infer<typeof translationDictionarySchema>;
