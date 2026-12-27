import type { PlaceId, ZoneId } from "@/lib/booking";

/**
 * One list of where guests stay, shared by the hotel finder, the bookings (doctor, IV, pharmacy request) and the
 * CMC Concierge (brief 18 Dec 2026 §5). Replaces the separate lists in lib/hotels.ts and lib/places.ts, which now
 * derive from this one.
 *
 * - id: stable (never change it once published; the guest's saved stay keeps it).
 * - page: the hotel delivery guide on this site, when there is one. A page is content, NOT proof of access.
 * - verified: property access confirmed by our operations team (CSV "Acceso"). Every entry is false today: access,
 *   hand-off point and timing are confirmed with the guest for each order or visit. Being listed never enables a
 *   charge; what we can book depends only on the area (see coverage()).
 * - Names describe where the guest is staying: no affiliation, rating or partnership with any property.
 * - Regional destinations are outside the confirmed service area: pharmacy delivery is a route check (quote first),
 *   doctor and IV availability must be confirmed by our team. Never a promise of delivery, fee or arrival time.
 */
export type StayKind = "hotel" | "area" | "regional";
export type StayEntry = {
  id: string;
  name: string;
  zone: ZoneId | "";
  kind: StayKind;
  place: PlaceId;
  /** Other ways guests write it ("gran velas", "villa valencia"). Lowercase, no accents needed. */
  aliases: string[];
  verified: boolean;
  page?: string;
  /** Neighborhood or region shown under the name. */
  also?: string;
};
export type Service = "pharmacy" | "doctor" | "iv";
/** book: the normal request/booking flow (access confirmed with the guest). check: ask our team first, nothing charged online. */
export type Coverage = "book" | "check";

export const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/&/g, " and ").replace(/[’']/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const idOf = (name: string) => fold(name).replace(/ /g, "-");

const P = (page: string, name: string, zone: ZoneId, aliases: string[] = []): StayEntry => ({ id: idOf(name), name, zone, kind: "hotel", place: "hotel", aliases, verified: false, page });
const H = (name: string, zone: ZoneId, also?: string, aliases: string[] = []): StayEntry => ({ id: idOf(name), name, zone, kind: "hotel", place: "hotel", aliases, verified: false, also });
const A = (name: string, zone: ZoneId, also: string, aliases: string[] = []): StayEntry => ({ id: idOf(name), name, zone, kind: "area", place: "villa", aliases, verified: false, also });
const R = (name: string, also: string, aliases: string[], place: PlaceId = "villa"): StayEntry => ({ id: idOf(name), name, zone: "", kind: "regional", place, aliases, verified: false, also });

export const STAYS: StayEntry[] = [
  // Hotels with a delivery guide on this site (the 28 pages of /delivery-areas)
  P("pharmacy-near-bahia-hotel-cabo-san-lucas-marina-delivery", "Bahia Hotel Cabo San Lucas", "csl", ["bahia hotel"]),
  P("pharmacy-near-breathless-cabo-san-lucas-resort", "Breathless Cabo San Lucas Resort & Spa", "csl"),
  P("pharmacy-near-grand-solmar-lands-end-cabo", "Grand Solmar Land’s End Resort", "csl", ["grand solmar lands end"]),
  P("pharmacy-near-hard-rock-hotel-los-cabos", "Hard Rock Hotel Los Cabos", "csl"),
  P("pharmacy-near-hotel-tesoro-los-cabos-marina-delivery", "Hotel Tesoro Los Cabos", "csl"),
  P("pharmacy-near-me-cabo-hotel", "ME Cabo by Meliá", "csl", ["me cabo", "me by melia"]),
  P("pharmacy-near-nobu-hotel-los-cabos", "Nobu Hotel Los Cabos", "csl"),
  P("pharmacy-near-pueblo-bonito-pacifica-cabo", "Pueblo Bonito Pacifica Resort", "csl"),
  P("pharmacy-delivery-pueblo-bonito-sunset-beach-pedregal", "Pueblo Bonito Sunset Beach", "csl"),
  P("pharmacy-near-riu-palace-cabo-san-lucas", "Hotel Riu Palace Cabo San Lucas", "csl", ["riu palace cabo san lucas"]),
  P("pharmacy-near-sandos-finisterra-los-cabos-fast-delivery", "Sandos Finisterra Los Cabos", "csl"),
  P("pharmacy-near-waldorf-astoria-pedregal-cabo", "Waldorf Astoria Los Cabos Pedregal", "csl"),
  P("pharmacy-near-chileno-bay-resort-auberge-collection-cabo", "Chileno Bay Resort", "corridor"),
  P("pharmacy-near-esperanza-auberge-resort-cabo", "Esperanza, an Auberge Resort", "corridor"),
  P("pharmacy-near-garza-blanca-resort-los-cabos", "Garza Blanca Resort & Spa Los Cabos", "corridor"),
  P("pharmacy-near-hacienda-del-mar-los-cabos-cabo-del-sol", "Hacienda del Mar Los Cabos", "corridor"),
  P("pharmacy-near-hilton-los-cabos-beach-golf", "Hilton Los Cabos Beach & Golf Resort", "corridor"),
  P("pharmacy-near-las-ventanas-al-paraiso-premium-pharmacy-service", "Las Ventanas al Paraiso", "corridor"),
  P("pharmacy-near-le-blanc-spa-resort-los-cabos", "Le Blanc Spa Resort Los Cabos", "corridor"),
  P("pharmacy-near-marquis-los-cabos-resort", "Marquis Los Cabos Resort", "corridor"),
  P("pharmacy-near-montage-los-cabos-resort-luxury-delivery-santa-maria-bay", "Montage Los Cabos Resort", "corridor"),
  P("pharmacy-near-one-only-palmilla-cabo", "One&Only Palmilla", "corridor", ["one only", "one and only", "palmilla resort"]),
  P("pharmacy-near-the-cape-hotel-cabo-san-lucas-delivery", "The Cape Hotel Cabo San Lucas", "corridor", ["the cape"]),
  P("pharmacy-near-dreams-los-cabos-resort-fast-delivery", "Dreams Los Cabos Resort", "corridor"),
  P("pharmacy-near-barcelo-gran-faro-los-cabos-hotel-delivery", "Barceló Gran Faro Los Cabos", "sjd"),
  P("pharmacy-near-cabo-azul-resort-fast-delivery-san-jose-del-cabo", "Cabo Azul Resort", "sjd"),
  P("pharmacy-near-hyatt-ziva-los-cabos", "Hyatt Ziva Los Cabos", "sjd"),
  P("pharmacy-near-secrets-puerto-los-cabos-fast-delivery-adults-only", "Secrets Puerto Los Cabos", "sjd"),

  // Cabo San Lucas: Médano, Marina, Centro and the Pacific side
  H("Villa del Palmar Beach Resort Cabo San Lucas", "csl", "Médano Beach", ["villa del palmar"]),
  H("Villa del Arco Beach Resort", "csl", "Médano Beach", ["villa del arco"]),
  H("Villa La Estancia Beach Resort", "csl", "Médano Beach", ["villa la estancia", "villa estancia"]),
  H("Casa Dorada Los Cabos", "csl", "Médano Beach"),
  H("Hacienda Beach Club & Residences", "csl", "Médano Beach"),
  H("Corazón Cabo Resort & Spa", "csl", "Médano Beach", ["corazon cabo"]),
  H("Cabo Villas Beach Resort", "csl", "Médano Beach"),
  H("Pueblo Bonito Rosé", "csl", "Médano Beach", ["pueblo bonito rose"]),
  H("Pueblo Bonito Los Cabos Blanco", "csl", "Médano Beach", ["pueblo bonito los cabos", "pueblo bonito blanco"]),
  H("Pueblo Bonito Montecristo Estates", "csl", "Quivira", ["montecristo"]),
  H("The Towers at Pueblo Bonito Pacifica", "csl", "Quivira"),
  H("Riu Santa Fe", "csl", "El Médano"),
  H("Riu Palace Baja California", "csl", "El Médano"),
  H("Playa Grande Resort", "csl", "Land’s End"),
  H("The Ridge at Playa Grande", "csl", "Land’s End"),
  H("Solmar Resort", "csl", "Land’s End"),
  H("Grand Solmar Pacific Dunes", "csl", "Rancho San Lucas", ["rancho san lucas", "grand solmar rancho san lucas"]),
  H("1 Homes Preview Cabo", "csl", "Marina", ["one homes"]),
  H("Marina Fiesta Resort & Spa", "csl", "Marina", ["marina fiesta"]),
  H("Marina Cabo Plaza", "csl", "Marina"),
  H("Cabo Vista Hotel", "csl", "Centro"),
  H("Cabo Inn Hotel", "csl", "Centro"),
  H("Hotel Mar de Cortez", "csl", "Centro", ["mar de cortez"]),
  H("The Bungalows Hotel", "csl", "Centro"),
  H("Los Milagros Hotel", "csl", "Centro"),
  H("Siesta Suites Hotel", "csl", "Marina", ["siesta suites"]),
  H("Casa Bella Boutique Hotel", "csl", "Centro"),
  H("Los Patios Hotel", "csl", "Centro"),
  H("Cabo Cush Hotel", "csl", "Centro"),
  H("Medano Hotel and Spa", "csl", "El Médano"),
  H("Seven Crown Express & Suites", "csl", "Centro", ["seven crown"]),
  H("Fairfield Inn Los Cabos", "csl"),
  H("City Express Plus Cabo San Lucas", "csl"),
  H("Comfort Inn Los Cabos", "csl"),
  H("Holiday Inn Express Cabo San Lucas", "csl"),
  H("Hotel Santa Fe Los Cabos", "csl"),
  H("Club Cascadas de Baja", "csl", "Médano Beach", ["cascadas de baja"]),

  // Tourist Corridor
  H("Grand Velas Los Cabos", "corridor", "Corridor", ["gran velas", "grand velas"]),
  H("Grand Velas Boutique Los Cabos", "corridor", "Corridor", ["gran velas boutique", "grand velas boutique"]),
  H("Villa La Valencia Beach Resort", "corridor", "Cabo Real", ["villa valencia", "villa la valencia"]),
  H("Four Seasons Resort Cabo San Lucas at Cabo del Sol", "corridor", "Cabo del Sol", ["four seasons", "four seasons cabo del sol"]),
  H("Park Hyatt Los Cabos at Cabo del Sol", "corridor", "Cabo del Sol", ["park hyatt"]),
  H("Grand Fiesta Americana Los Cabos", "corridor", "Cabo del Sol", ["fiesta americana"]),
  H("Zoëtry Casa del Mar Los Cabos", "corridor", "Cabo Real", ["zoetry", "casa del mar"]),
  H("Paradisus Los Cabos", "corridor", "Cabo Real"),
  H("The Westin Los Cabos Resort Villas", "corridor", "Corridor", ["westin"]),
  H("Solaz, a Luxury Collection Resort", "corridor", "Corridor", ["solaz"]),
  H("The Club at Solaz", "corridor", "Corridor"),
  H("Hacienda Encantada Resort", "corridor", "Corridor", ["hacienda encantada"]),
  H("The Cape Residences", "corridor", "Corridor"),
  H("Chileno Bay Residences", "corridor", "Chileno Bay"),
  H("Hyatt Vacation Club at Sirena del Mar", "corridor", "Corridor", ["sirena del mar"]),
  H("Hilton Grand Vacations Club La Pacifica", "corridor", "Corridor", ["la pacifica"]),
  H("Hampton Inn & Suites Los Cabos", "corridor", "Corridor", ["hampton inn"]),
  H("Club Regina Los Cabos", "corridor", "Corridor", ["club regina"]),
  H("Maravilla Los Cabos", "corridor", "Corridor", ["maravilla"]),

  // San José del Cabo and Puerto Los Cabos
  H("JW Marriott Los Cabos Beach Resort & Spa", "sjd", "Puerto Los Cabos", ["jw marriott"]),
  H("Zadún, a Ritz-Carlton Reserve", "sjd", "Puerto Los Cabos", ["zadun", "ritz carlton"]),
  H("Viceroy Los Cabos", "sjd", "Hotel Zone", ["viceroy"]),
  H("Royal Solaris Los Cabos", "sjd", "Hotel Zone", ["royal solaris"]),
  H("Royal Decameron Los Cabos", "sjd", "Hotel Zone", ["decameron"]),
  H("Holiday Inn Resort Los Cabos", "sjd", "Hotel Zone"),
  H("Krystal Grand Los Cabos", "sjd", "Hotel Zone", ["krystal grand"]),
  H("Posada Real Los Cabos", "sjd", "Hotel Zone"),
  H("The Grand Mayan Los Cabos", "sjd", "Hotel Zone", ["grand mayan"]),
  H("Alegranza Luxury Resort", "sjd", "San José del Cabo", ["alegranza"]),
  H("Hyatt Place Los Cabos", "sjd", "San José del Cabo"),
  H("BelAir Sunclub Hotel Cabos", "sjd", "San José del Cabo", ["belair"]),
  H("Cabo Surf Hotel", "sjd", "Costa Azul"),
  H("Cabo Break Hotel", "sjd", "Costa Azul"),
  H("Hotel El Ganzo", "sjd", "La Playita", ["el ganzo"]),
  H("Drift San José del Cabo", "sjd", "Centro", ["drift hotel"]),
  H("El Encanto Inn", "sjd", "Art District"),
  H("Casa Natalia", "sjd", "Centro"),
  H("Hotel Posada Señor Mañana", "sjd", "Centro", ["senor manana"]),
  H("Hotel Tropicana Los Cabos", "sjd", "Centro", ["tropicana inn", "hotel tropicana"]),
  H("Hotel Santa María del Cabo", "sjd", "Centro"),
  H("MariaMar Suites", "sjd", "Centro", ["maria mar"]),
  H("Six Two Four Urban Beach Hotel", "sjd", "Centro", ["624 urban beach"]),
  H("La Marina Inn", "sjd", "Centro"),
  H("Hotel Aeropuerto Los Cabos", "sjd", "Airport area"),

  // Villa, Airbnb and vacation-rental neighborhoods
  A("Pedregal", "csl", "villas & rentals", ["pedregal villas"]),
  A("Médano Beach condos", "csl", "villas & rentals", ["medano beach"]),
  A("Centro & Marina (Cabo San Lucas)", "csl", "Airbnb & condos", ["downtown cabo", "centro cabo"]),
  A("El Tezal", "csl", "homes & rentals"),
  A("Diamante", "csl", "villas", ["diamante cabo san lucas"]),
  A("Quivira", "csl", "villas & condos"),
  A("Misiones del Cabo", "corridor", "condos"),
  A("Cabo Bello", "corridor", "homes"),
  A("Cabo del Sol", "corridor", "villas"),
  A("Cabo Real", "corridor", "villas & condos"),
  A("El Dorado", "corridor", "villas"),
  A("Chileno Bay", "corridor", "villas"),
  A("Las Viudas", "corridor", "villas", ["las viudas villas"]),
  A("Palmilla", "corridor", "villas"),
  A("Querencia", "corridor", "villas"),
  A("Costa Azul", "sjd", "condos & rentals"),
  A("Centro & Art District (San José)", "sjd", "Airbnb & homes", ["downtown san jose", "art district"]),
  A("Puerto Los Cabos", "sjd", "villas", ["puerto los cabos villas"]),

  // Regional destinations: ask first, no delivery or visit promise
  R("Todos Santos", "Pacific coast", ["todos santos"]),
  R("El Pescadero & Cerritos", "Pacific coast", ["cerritos", "pescadero"]),
  R("La Paz", "Baja California Sur", ["la paz"]),
  R("Los Barriles", "East Cape", ["los barriles"]),
  R("La Ribera & Costa Palmas", "East Cape", ["costa palmas", "la ribera", "east cape"]),
  R("Four Seasons Resort Los Cabos at Costa Palmas", "East Cape", ["four seasons", "four seasons costa palmas"], "hotel"),
  R("Cabo Pulmo", "East Cape", ["cabo pulmo"]),
  R("Miraflores & Santiago", "Sierra", ["miraflores"]),
];

const BY_ID = new Map(STAYS.map((s) => [s.id, s]));
export const stayById = (id?: string) => (id ? BY_ID.get(id) : undefined);
/** Entry of a hotel delivery guide (/slug). */
export const stayByPage = (slug: string) => STAYS.find((s) => s.page === slug);

/** Areas where each service is booked normally (owner-confirmed). Being listed in STAYS never widens them. */
const SERVICE_ZONES: Record<Service, ZoneId[]> = { pharmacy: ["csl", "corridor", "sjd"], doctor: ["csl", "corridor", "sjd"], iv: ["csl", "corridor", "sjd"] };
export function coverage(s: Pick<StayEntry, "zone" | "kind"> | null | undefined, svc: Service): Coverage {
  return s && s.kind !== "regional" && s.zone && SERVICE_ZONES[svc].includes(s.zone) ? "book" : "check";
}

/** Everything a guest may type for an entry: name, neighborhood and aliases, folded. */
const haystack = (s: StayEntry) => [s.name, ...s.aliases].map(fold);
/**
 * Finder search: every word typed must start a word of the name or an alias ("gran velas" → both Grand Velas,
 * "villa valencia" → Villa La Valencia). Accents and case don't matter. Hotels first, then areas, then regional.
 */
export function searchStays(q: string, zone: ZoneId | "" = "", list: StayEntry[] = STAYS): StayEntry[] {
  const qw = fold(q).split(" ").filter(Boolean);
  const rank = { hotel: 0, area: 1, regional: 2 } as const;
  return list
    .filter((s) => !zone || s.zone === zone)
    .map((s) => {
      if (!qw.length) return { s, score: 0 };
      const hits = haystack(s).map((h) => {
        const hw = h.split(" ");
        return qw.every((w) => hw.some((x) => x.startsWith(w))) ? (h.startsWith(qw.join(" ")) ? 2 : 1) : 0;
      });
      return { s, score: Math.max(...hits) };
    })
    .filter((x) => !qw.length || x.score > 0)
    .sort((a, b) => b.score - a.score || rank[a.s.kind] - rank[b.s.kind] || a.s.name.localeCompare(b.s.name))
    .map((x) => x.s);
}

/** Words too common to name a place on their own. */
const GENERIC = new Set(["pharmacy", "near", "delivery", "the", "los", "cabo", "cabos", "san", "lucas", "jose", "del", "resort", "resorts", "hotel", "hotels", "beach", "golf", "spa", "collection", "auberge", "and", "bay", "an", "by", "al", "villa", "villas", "grand", "gran", "club", "inn", "suites", "residences", "royal", "casa", "hacienda", "marina", "playa", "palace", "homes", "home", "house", "condos", "boutique", "express", "plus", "reserve", "luxury", "urban"]);
const tokens = (s: string) => fold(s).split(" ").filter((w) => w.length >= 3 && !GENERIC.has(w));
/** Phrases that name an entry in free text: its short name (without "Los Cabos", "Resort"…) and its aliases. */
const shortName = (name: string) => fold(name.split(/,| \(/)[0]).replace(/^(the|hotel) /, "").replace(/ (los cabos|cabo san lucas|san jose del cabo|beach resort and spa|resort and spa|beach resort|resort|hotel|and spa|condos)$/g, "").replace(/ (los cabos|resort)$/, "").trim();

export type Match = { entry: StayEntry } | "ambiguous" | null;
/**
 * The place a visitor names in a sentence (CMC Concierge), from this list only. Hotel guides match on their
 * distinctive words, as before; the other entries only on their short name or an alias, so everyday words
 * ("holiday", "comfort", "seven") never turn into a hotel. Equal best scores → "ambiguous" (the finder decides).
 */
export function matchStay(q: string): Match {
  const qw = fold(q).split(" ").filter(Boolean);
  const set = new Set(qw);
  const flat = ` ${qw.join(" ")} `;
  const has = (p: string) => p.length >= 4 && flat.includes(` ${p} `);
  const names = (s: StayEntry) => [...s.aliases.map(fold), shortName(s.name)];
  const scored = STAYS.map((s) => {
    const hits = names(s).filter(has).sort((a, b) => b.length - a.length);
    const phrase = hits.length ? hits[0].split(" ").length + 1 : 0;
    const said = hits[0] ?? "";
    let tok = 0;
    if (s.page) {
      const t = tokens(s.name);
      const hit = t.filter((x) => set.has(x)).length;
      tok = t.length && set.has(t[0]) && (hit >= 2 || t.length === 1 || t[0].length >= 5) ? hit : 0;
    }
    return { s, score: Math.max(phrase, tok), said };
  }).filter((x) => x.score > 0).sort((a, b) => b.score - a.score);
  if (!scored.length) return null;
  if (scored.length > 1 && scored[0].score === scored[1].score) return "ambiguous";
  // "Gran Velas" names Grand Velas Los Cabos and Grand Velas Boutique alike: let the guest choose
  const said = scored[0].said;
  if (said && STAYS.some((o) => o !== scored[0].s && names(o).some((p) => p.startsWith(`${said} `) && !has(p)))) return "ambiguous";
  return { entry: scored[0].s };
}
