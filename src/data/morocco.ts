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
  {
    id: "tangier",
    label: "Tangier",
    coords: "35.76°N · 5.83°W",
    x: 408.1,
    y: 41.3,
    labelSide: "left",
  },
  {
    id: "alhoceima",
    label: "Al Hoceima",
    coords: "35.25°N · 3.93°W",
    x: 472.8,
    y: 61.6,
    labelSide: "right",
  },
  {
    id: "chefchaouen",
    label: "Chefchaouen",
    coords: "35.17°N · 5.26°W",
    x: 427.5,
    y: 64.8,
    labelSide: "left-low",
  },
  {
    id: "rabat",
    label: "Rabat",
    coords: "34.02°N · 6.84°W",
    x: 373.6,
    y: 110.5,
    labelSide: "left",
  },
  {
    id: "casablanca",
    label: "Casablanca",
    coords: "33.57°N · 7.59°W",
    x: 348.1,
    y: 128.4,
    labelSide: "left-low",
  },
  { id: "fes", label: "Fes", coords: "34.03°N · 5.00°W", x: 436.4, y: 110.1, labelSide: "right" },
  {
    id: "marrakech",
    label: "Marrakech",
    coords: "31.63°N · 7.98°W",
    x: 334.8,
    y: 205.5,
    labelSide: "top-left",
  },
  {
    id: "ouarzazate",
    label: "Ouarzazate",
    coords: "30.93°N · 6.91°W",
    x: 371.2,
    y: 233.3,
    labelSide: "right-low",
  },
  {
    id: "merzouga",
    label: "Merzouga",
    coords: "31.10°N · 4.01°W",
    x: 470.1,
    y: 226.5,
    labelSide: "right",
  },
  {
    id: "chigaga",
    label: "Erg Chigaga",
    coords: "29.83°N · 6.17°W",
    x: 396.5,
    y: 277,
    labelSide: "right",
  },
  {
    id: "essaouira",
    label: "Essaouira",
    coords: "31.51°N · 9.76°W",
    x: 274.1,
    y: 210.2,
    labelSide: "left",
  },
  {
    id: "taghazout",
    label: "Taghazout & Legzira",
    coords: "29.95°N · 9.85°W",
    x: 271,
    y: 272.2,
    labelSide: "left",
  },
  {
    id: "dakhla",
    label: "Dakhla",
    coords: "23.72°N · 15.94°W",
    x: 63.4,
    y: 519.8,
    labelSide: "right",
  },
] as const;
