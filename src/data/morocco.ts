export const MOROCCO_REGIONS = [
  "Mediterranean North",
  "Chefchaouen & Rif",
  "Imperial Cities",
  "Marrakech & High Atlas",
  "Sahara Desert",
  "Atlantic South",
] as const;

export type MoroccoRegion = (typeof MOROCCO_REGIONS)[number];

export const BLOG_CATEGORIES = [
  "Imperial Cities",
  "Rif & North",
  "Atlantic Coast",
  "Ancient Heritage",
] as const;

export type BlogCategory = (typeof BLOG_CATEGORIES)[number];

export interface HeroSlide {
  readonly href: string;
  readonly id: string;
  readonly imageKey: "sahara" | "mediterranean" | "marrakech" | "atlantic";
  readonly number: string;
}

export const HERO_SLIDES: readonly HeroSlide[] = [
  {
    id: "sahara-erg-chebbi",
    number: "01",
    imageKey: "sahara",
    href: "/tours/sahara-erg-chebbi-3-days-marrakech",
  },
  {
    id: "mediterranean-north",
    number: "02",
    imageKey: "mediterranean",
    href: "/destinations/mediterranean-north",
  },
  {
    id: "imperial-marrakech",
    number: "03",
    imageKey: "marrakech",
    href: "/tours/casablanca-to-marrakech-sahara-6-days",
  },
  {
    id: "atlantic-south",
    number: "04",
    imageKey: "atlantic",
    href: "/tours/agadir-to-marrakech-sahara-4-days",
  },
];

export const ROUTE_MAP_NODES = [
  { id: "tangier", label: "Tangier" },
  { id: "alhoceima", label: "Al Hoceima" },
  { id: "chefchaouen", label: "Chefchaouen" },
  { id: "rabat", label: "Rabat" },
  { id: "casablanca", label: "Casablanca" },
  { id: "fes", label: "Fes" },
  { id: "marrakech", label: "Marrakech" },
  { id: "ouarzazate", label: "Ouarzazate" },
  { id: "merzouga", label: "Merzouga" },
  { id: "chigaga", label: "Erg Chigaga" },
  { id: "essaouira", label: "Essaouira" },
  { id: "taghazout", label: "Taghazout & Legzira" },
  { id: "dakhla", label: "Dakhla" },
] as const;
