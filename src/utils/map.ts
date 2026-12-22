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
