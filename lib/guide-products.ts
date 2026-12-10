import { hasPrice, isRx, search, type ProductSummary } from "@/lib/products";

/**
 * Catalog products shown at the end of a travel guide, so a reader who came from Google sees real items and prices.
 * Only everyday, non-prescription products. Guides about prescription or sensitive topics have no list on purpose.
 */
type Guide = { re: RegExp; title: string; category: string; categoryName: string; queries: string[] };
const GUIDES: Guide[] = [
  { re: /sunburn/i, title: "After-sun and sunscreen", category: "sun-care", categoryName: "sunscreen & sun care", queries: ["aloe vera tan", "sunscreen spf 50"] },
  { re: /sunscreen|medano/i, title: "Sunscreen", category: "sun-care", categoryName: "sunscreen & sun care", queries: ["caribbean beach", "sunscreen spf 50"] },
  { re: /motion-sickness/i, title: "Motion sickness tablets", category: "digestive-gi-care", categoryName: "stomach & digestive care", queries: ["dramamine", "meclizine"] },
  { re: /stomach|diarrhea|digest/i, title: "Stomach and rehydration", category: "digestive-gi-care", categoryName: "stomach & digestive care", queries: ["loperamide", "bismuth", "electrolyte"] },
  { re: /hangover|hydrat|electrolyte/i, title: "Electrolytes", category: "hydration-electrolytes", categoryName: "hydration & electrolytes", queries: ["electrolyte"] },
  { re: /allerg|antihist|pollen/i, title: "Allergy medicine", category: "allergy-otc", categoryName: "allergy medicine", queries: ["cetirizine", "loratadine"] },
  { re: /insect|bug|bite|mosquito|repellent/i, title: "Mosquito repellent", category: "insect-repellents", categoryName: "insect repellents", queries: ["off repellent", "bye bites"] },
  { re: /pain|headache|migraine/i, title: "Pain and fever relief", category: "pain-fever-relief", categoryName: "pain & fever relief", queries: ["ibuprofen", "paracetamol"] },
  { re: /first-aid|wound/i, title: "First aid supplies", category: "wound-care-first-aid", categoryName: "first aid supplies", queries: ["adhesive bandage", "gauze"] },
];

const PETS = /\b(pets?|dogs?|cats?|gatos?|perros?|mascotas?|grandpet)\b/i;
/** Combinations and injectables are left out: the list is for plain products a traveler recognizes. */
const COMBO = /\/|codeine|orphenadrine|caffeine|betamethasone|suppositor|inject|pseudoephedrine|brighten/i;

export function guideProducts(slug: string) {
  const g = GUIDES.find((x) => x.re.test(slug));
  if (!g) return null;
  const per = Math.ceil(4 / g.queries.length);
  const items: ProductSummary[] = [];
  for (const q of g.queries) {
    // With a photo first, then the most affordable; the catalog repeats some products, so one per name
    const found = search({ q, sort: "price-asc" }).items
      .filter((p) => hasPrice(p) && !isRx(p) && !PETS.test(p.name) && !COMBO.test(p.name))
      .sort((a, b) => Number(!a.img) - Number(!b.img) || a.price - b.price);
    let added = 0;
    for (const p of found) {
      if (added === per) break;
      if (items.some((x) => x.name === p.name)) continue;
      items.push(p);
      added++;
    }
  }
  return items.length ? { title: g.title, category: g.category, categoryName: g.categoryName, items: items.slice(0, 4) } : null;
}
