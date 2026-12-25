export type MapLayer = "k" | "m";

export type MapTarget =
  | { readonly kind: "place"; readonly query: string; readonly zoom: number }
  | { readonly kind: "route"; readonly places: readonly string[] };

/** Build a Google Maps embed iframe URL for either a multi-stop route or single place query. */
export function buildMapEmbedUrl(target: MapTarget, layer: MapLayer = "m", locale = "en"): string {
  if (target.kind === "route" && target.places.length >= 2) {
    const [origin, ...stops] = target.places;
    if (origin) {
      const params = new URLSearchParams({
        daddr: stops.join(" to:"),
        f: "d",
        hl: locale,
        output: "embed",
        saddr: origin,
        source: "s_d",
        t: layer,
      });
      return `https://maps.google.com/maps?${params.toString()}`;
    }
  }

  const query = target.kind === "place" ? target.query : (target.places[0] ?? "Morocco");
  const zoom = target.kind === "place" ? target.zoom : 7;
  const params = new URLSearchParams({
    hl: locale,
    output: "embed",
    q: query,
    t: layer,
    z: String(zoom),
  });
  return `https://maps.google.com/maps?${params.toString()}`;
}

/** Build a direct external Google Maps multi-stop directions URL. */
export function buildMapDirectionsUrl(places: readonly string[]): string {
  return `https://www.google.com/maps/dir/${places.map((place) => encodeURIComponent(place)).join("/")}`;
}

const PLACE_RESOLVERS: readonly (readonly [string, string])[] = [
  ["tangier", "Tangier, Morocco"],
  ["asilah", "Asilah, Morocco"],
  ["tetouan", "Tetouan, Morocco"],
  ["tamuda", "M'diq, Morocco"],
  ["al hoceima", "Al Hoceima, Morocco"],
  ["chefchaouen", "Chefchaouen, Morocco"],
  ["volubilis", "Meknes, Morocco"],
  ["meknes", "Meknes, Morocco"],
  ["rabat", "Rabat, Morocco"],
  ["casablanca", "Casablanca, Morocco"],
  ["fes", "Fes, Morocco"],
  ["ifrane", "Ifrane, Morocco"],
  ["ziz", "Errachidia, Morocco"],
  ["merzouga", "Merzouga, Morocco"],
  ["erg chebbi", "Merzouga, Morocco"],
  ["tizi n'tichka", "Tizi n'Tichka, Morocco"],
  ["ait benhaddou", "Ait Benhaddou, Morocco"],
  ["ouarzazate", "Ouarzazate, Morocco"],
  ["dades", "Boumalne Dades, Morocco"],
  ["todra", "Tinghir, Morocco"],
  ["draa", "Tamgroute, Morocco"],
  ["m'hamid", "M'Hamid El Ghizlane, Morocco"],
  ["chigaga", "M'Hamid El Ghizlane, Morocco"],
  ["iriqui", "Taroudant, Morocco"],
  ["taroudant", "Taroudant, Morocco"],
  ["ouirgane", "Ouirgane, Morocco"],
  ["argan", "Sidi Mokhtar, Morocco"],
  ["marrakech", "Marrakech, Morocco"],
  ["essaouira", "Essaouira, Morocco"],
  ["agadir", "Agadir, Morocco"],
  ["taghazout", "Taghazout, Morocco"],
  ["imsouane", "Taghazout, Morocco"],
  ["mirleft", "Mirleft, Morocco"],
  ["legzira", "Legzira Beach, Morocco"],
  ["dakhla", "Dakhla, Morocco"],
  ["zagora", "Zagora, Morocco"],
  ["foum zguid", "Foum Zguid, Morocco"],
  ["taznakht", "Tazenakht, Morocco"],
  ["alnif", "Alnif, Morocco"],
  ["midelt", "Midelt, Morocco"],
  ["azrou", "Azrou, Morocco"],
  ["beni mellal", "Beni Mellal, Morocco"],
  ["ouzoud", "Ouzoud Falls, Morocco"],
  ["chichaoua", "Chichaoua, Morocco"],
  ["asni", "Asni, Morocco"],
  ["imlil", "Imlil, Morocco"],
  ["aroumd", "Aroumd, Morocco"],
  ["ourika", "Ourika Valley, Morocco"],
  ["setti fatma", "Setti Fatma, Morocco"],
  ["lalla takerkoust", "Lalla Takerkoust, Morocco"],
  ["agafay", "Agafay Desert, Morocco"],
  ["palmeraie", "Palmeraie, Marrakech, Morocco"],
];

/** Resolve a free-form itinerary stop label to a geocodable Moroccan place query. */
export function resolveRoutePlace(stop: string): string {
  const lower = stop.toLowerCase();
  for (const [needle, resolved] of PLACE_RESOLVERS) {
    if (lower.includes(needle)) {
      return resolved;
    }
  }
  const primary = stop
    .split("&", 1)[0]
    ?.replaceAll(/\([^)]*\)/gu, "")
    .trim();
  if (primary) {
    return `${primary}, Morocco`;
  }
  return `${stop}, Morocco`;
}

/** Collapse consecutive duplicate place queries and cap multi-stop routes at 6 stops. */
export function dedupeRoutePlaces(places: readonly string[]): string[] {
  const unique: string[] = [];
  for (const place of places) {
    if (unique.at(-1) !== place) {
      unique.push(place);
    }
  }
  return unique.slice(0, 6);
}
