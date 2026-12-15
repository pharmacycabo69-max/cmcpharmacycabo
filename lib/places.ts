import type { PlaceId, ZoneId } from "@/lib/booking";

/**
 * Places a guest can pick in the hotel finder besides the 28 hotel pages (lib/hotels.ts): more hotels, villa and
 * vacation-rental neighborhoods, and regional destinations. Names describe where the guest is staying, nothing else:
 * no affiliation with any property is implied (the finder says so), and no page is created for them (owner rule:
 * no near-identical hotel pages). Regional destinations are outside the confirmed delivery area (Cabo San Lucas,
 * Tourist Corridor, San José del Cabo): they only offer "ask on WhatsApp", never an order or a delivery promise.
 */
export type Kind = "hotel" | "area" | "regional";
export type Place = { name: string; zone: ZoneId | ""; kind: Kind; place: PlaceId; also?: string };

const H = (name: string, zone: ZoneId, also?: string): Place => ({ name, zone, kind: "hotel", place: "hotel", also });
const A = (name: string, zone: ZoneId, also?: string): Place => ({ name, zone, kind: "area", place: "villa", also });
const R = (name: string, also?: string): Place => ({ name, zone: "", kind: "regional", place: "villa", also });

export const EXTRA_PLACES: Place[] = [
  // Hotels and resorts in Cabo San Lucas (Médano, Marina, Centro, Pacific side)
  H("Casa Dorada Los Cabos", "csl", "Médano Beach"),
  H("Villa del Palmar Cabo San Lucas", "csl", "Médano Beach"),
  H("Villa La Estancia Los Cabos", "csl", "Médano Beach"),
  H("Hacienda Beach Club & Residences", "csl", "Médano Beach"),
  H("Corazón Cabo Resort & Spa", "csl", "Médano Beach"),
  H("Cabo Villas Beach Resort", "csl", "Médano Beach"),
  H("Pueblo Bonito Rosé", "csl", "Médano Beach"),
  H("Pueblo Bonito Los Cabos Blanco", "csl", "Médano Beach"),
  H("Pueblo Bonito Montecristo", "csl", "Quivira"),
  H("Playa Grande Resort", "csl", "Land's End"),
  H("Solmar Resort", "csl", "Land's End"),
  H("Grand Solmar at Rancho San Lucas", "csl", "Pacific side"),
  H("Marina Fiesta Resort", "csl", "Marina"),
  H("Hotel Mar de Cortez", "csl", "Centro"),
  H("Siesta Suites", "csl", "Marina"),
  H("Riu Santa Fe", "csl", "El Medano"),
  H("Riu Palace Baja California", "csl", "El Medano"),
  // Tourist Corridor
  H("Grand Velas Los Cabos", "corridor"),
  H("Grand Fiesta Americana Los Cabos", "corridor", "Cabo del Sol"),
  H("Park Hyatt Los Cabos at Cabo del Sol", "corridor", "Cabo del Sol"),
  H("Casa del Mar Golf Resort & Spa", "corridor", "Cabo Real"),
  H("Paradisus Los Cabos", "corridor", "Cabo Real"),
  H("Westin Los Cabos Resort Villas", "corridor"),
  H("Solaz, a Luxury Collection Resort", "corridor"),
  H("Cabo Surf Hotel", "corridor", "Costa Azul"),
  // San José del Cabo and Puerto Los Cabos
  H("Royal Solaris Los Cabos", "sjd", "Hotel Zone"),
  H("Holiday Inn Resort Los Cabos", "sjd", "Hotel Zone"),
  H("Krystal Grand Los Cabos", "sjd", "Hotel Zone"),
  H("JW Marriott Los Cabos Beach Resort", "sjd", "Puerto Los Cabos"),
  H("Zadún, a Ritz-Carlton Reserve", "sjd", "Puerto Los Cabos"),
  H("El Encanto Inn", "sjd", "Art District"),
  H("Casa Natalia", "sjd", "Centro"),
  // Villa, Airbnb and vacation-rental neighborhoods
  A("Pedregal", "csl", "villas & rentals"),
  A("Médano Beach condos", "csl", "villas & rentals"),
  A("Centro & Marina (Cabo San Lucas)", "csl", "Airbnb & condos"),
  A("El Tezal", "csl", "homes & rentals"),
  A("Diamante", "csl", "villas"),
  A("Quivira", "csl", "villas & condos"),
  A("Misiones del Cabo", "corridor", "condos"),
  A("Cabo Bello", "corridor", "homes"),
  A("Cabo del Sol", "corridor", "villas"),
  A("Cabo Real", "corridor", "villas & condos"),
  A("El Dorado", "corridor", "villas"),
  A("Chileno Bay", "corridor", "villas"),
  A("Palmilla", "corridor", "villas"),
  A("Querencia", "corridor", "villas"),
  A("Costa Azul", "sjd", "condos & rentals"),
  A("Centro & Art District (San José)", "sjd", "Airbnb & homes"),
  A("Puerto Los Cabos", "sjd", "villas"),
  // Regional destinations: ask first, no delivery promise
  R("Todos Santos", "Pacific coast"),
  R("El Pescadero & Cerritos", "Pacific coast"),
  R("La Paz", "Baja California Sur"),
  R("Los Barriles", "East Cape"),
  R("La Ribera & Costa Palmas", "East Cape"),
  R("Cabo Pulmo", "East Cape"),
  R("Miraflores & Santiago", "Sierra"),
];
