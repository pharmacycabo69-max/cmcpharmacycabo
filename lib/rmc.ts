// The five RMC Pharmacy stores. Their own pages (hours, photos, directions) live on rmcpharmacy.com;
// CMC only identifies them and links there. Do not attribute IV therapy to a store counter.
const BASE = "https://www.rmcpharmacy.com/locations/";
export const RMC_STORES = [
  { slug: "ocean", name: "Ocean Pharmacy", where: "Paseo de la Marina, módulo 103" },
  { slug: "celeste", name: "Celeste Pharmacy", where: "Downtown, Blvd. Lázaro Cárdenas" },
  { slug: "plaza-gali", name: "RMC Pharmacy — Plaza Gali", where: "Plaza Gali, local 47" },
  { slug: "plaza-embarcadero", name: "RMC Pharmacy — Plaza Embarcadero", where: "Plaza Embarcadero, local 15" },
  { slug: "mercado-marina", name: "RMC Pharmacy — Mercado Marina", where: "Mercado Marina 11" },
].map((s) => ({ ...s, url: BASE + s.slug }));

/** Store slug when the link opens one of the five store pages (click measurement). */
export const storeFromUrl = (href: string) => RMC_STORES.find((s) => s.url === href)?.slug ?? "";
