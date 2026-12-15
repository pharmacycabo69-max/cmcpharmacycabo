import type { ZoneId } from "@/lib/booking";

/**
 * Area of each hotel delivery page (the 28 pages in deliveryAreas()). Used to filter /delivery-areas by city and
 * to pre-select the area when a guest books a doctor or IV from a hotel page. Pacific-side resorts west of
 * Cabo San Lucas (Pedregal, Diamante, Quivira, Land's End) count as Cabo San Lucas; resorts between both towns
 * as the Tourist Corridor. A page not listed here shows under "All" only.
 */
export const HOTEL_ZONE: Record<string, ZoneId> = {
  "pharmacy-near-bahia-hotel-cabo-san-lucas-marina-delivery": "csl",
  "pharmacy-near-breathless-cabo-san-lucas-resort": "csl",
  "pharmacy-near-grand-solmar-lands-end-cabo": "csl",
  "pharmacy-near-hard-rock-hotel-los-cabos": "csl",
  "pharmacy-near-hotel-tesoro-los-cabos-marina-delivery": "csl",
  "pharmacy-near-me-cabo-hotel": "csl",
  "pharmacy-near-nobu-hotel-los-cabos": "csl",
  "pharmacy-near-pueblo-bonito-pacifica-cabo": "csl",
  "pharmacy-delivery-pueblo-bonito-sunset-beach-pedregal": "csl",
  "pharmacy-near-riu-palace-cabo-san-lucas": "csl",
  "pharmacy-near-sandos-finisterra-los-cabos-fast-delivery": "csl",
  "pharmacy-near-waldorf-astoria-pedregal-cabo": "csl",
  "pharmacy-near-chileno-bay-resort-auberge-collection-cabo": "corridor",
  "pharmacy-near-esperanza-auberge-resort-cabo": "corridor",
  "pharmacy-near-garza-blanca-resort-los-cabos": "corridor",
  "pharmacy-near-hacienda-del-mar-los-cabos-cabo-del-sol": "corridor",
  "pharmacy-near-hilton-los-cabos-beach-golf": "corridor",
  "pharmacy-near-las-ventanas-al-paraiso-premium-pharmacy-service": "corridor",
  "pharmacy-near-le-blanc-spa-resort-los-cabos": "corridor",
  "pharmacy-near-marquis-los-cabos-resort": "corridor",
  "pharmacy-near-montage-los-cabos-resort-luxury-delivery-santa-maria-bay": "corridor",
  "pharmacy-near-one-only-palmilla-cabo": "corridor",
  "pharmacy-near-the-cape-hotel-cabo-san-lucas-delivery": "corridor",
  "pharmacy-near-dreams-los-cabos-resort-fast-delivery": "corridor",
  "pharmacy-near-barcelo-gran-faro-los-cabos-hotel-delivery": "sjd",
  "pharmacy-near-cabo-azul-resort-fast-delivery-san-jose-del-cabo": "sjd",
  "pharmacy-near-hyatt-ziva-los-cabos": "sjd",
  "pharmacy-near-secrets-puerto-los-cabos-fast-delivery-adults-only": "sjd",
};

export const hotelZone = (slug: string): ZoneId | "" => HOTEL_ZONE[slug] ?? "";

/** Display name of each hotel page (same as hotelName(page.title)); used by the Concierge, which runs in the browser. */
export const HOTEL_NAME: Record<string, string> = {
  "pharmacy-near-breathless-cabo-san-lucas-resort": "Breathless Cabo San Lucas Resort & Spa",
  "pharmacy-near-esperanza-auberge-resort-cabo": "Esperanza, an Auberge Resort",
  "pharmacy-near-garza-blanca-resort-los-cabos": "Garza Blanca Resort & Spa Los Cabos",
  "pharmacy-near-grand-solmar-lands-end-cabo": "Grand Solmar Land’s End Resort",
  "pharmacy-near-hard-rock-hotel-los-cabos": "Hard Rock Hotel Los Cabos",
  "pharmacy-near-hilton-los-cabos-beach-golf": "Hilton Los Cabos Beach & Golf Resort",
  "pharmacy-near-riu-palace-cabo-san-lucas": "Hotel Riu Palace Cabo San Lucas",
  "pharmacy-near-hyatt-ziva-los-cabos": "Hyatt Ziva Los Cabos",
  "pharmacy-near-le-blanc-spa-resort-los-cabos": "Le Blanc Spa Resort Los Cabos",
  "pharmacy-near-marquis-los-cabos-resort": "Marquis Los Cabos Resort",
  "pharmacy-near-me-cabo-hotel": "ME Cabo by Meliá",
  "pharmacy-near-nobu-hotel-los-cabos": "Nobu Hotel Los Cabos",
  "pharmacy-near-one-only-palmilla-cabo": "One&Only Palmilla",
  "pharmacy-near-pueblo-bonito-pacifica-cabo": "Pueblo Bonito Pacifica Resort",
  "pharmacy-delivery-pueblo-bonito-sunset-beach-pedregal": "Pueblo Bonito Sunset Beach",
  "pharmacy-near-waldorf-astoria-pedregal-cabo": "Waldorf Astoria Los Cabos Pedregal",
  "pharmacy-near-bahia-hotel-cabo-san-lucas-marina-delivery": "Bahia Hotel Cabo San Lucas",
  "pharmacy-near-barcelo-gran-faro-los-cabos-hotel-delivery": "Barceló Gran Faro Los Cabos",
  "pharmacy-near-cabo-azul-resort-fast-delivery-san-jose-del-cabo": "Cabo Azul Resort",
  "pharmacy-near-chileno-bay-resort-auberge-collection-cabo": "Chileno Bay Resort",
  "pharmacy-near-dreams-los-cabos-resort-fast-delivery": "Dreams Los Cabos Resort",
  "pharmacy-near-hacienda-del-mar-los-cabos-cabo-del-sol": "Hacienda del Mar Los Cabos",
  "pharmacy-near-hotel-tesoro-los-cabos-marina-delivery": "Hotel Tesoro Los Cabos",
  "pharmacy-near-las-ventanas-al-paraiso-premium-pharmacy-service": "Las Ventanas al Paraiso",
  "pharmacy-near-montage-los-cabos-resort-luxury-delivery-santa-maria-bay": "Montage Los Cabos Resort",
  "pharmacy-near-sandos-finisterra-los-cabos-fast-delivery": "Sandos Finisterra Los Cabos",
  "pharmacy-near-secrets-puerto-los-cabos-fast-delivery-adults-only": "Secrets Puerto Los Cabos",
  "pharmacy-near-the-cape-hotel-cabo-san-lucas-delivery": "The Cape Hotel Cabo San Lucas",
};
