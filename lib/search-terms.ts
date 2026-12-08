// Catalog search helpers: accent-insensitive, presentation-aware ("400 mg" = "400mg") and EN/ES equivalents of
// active ingredients and common brand names. An equivalent only widens a search; it never adds products that are not
// in the catalog, and it says nothing about stock (the pharmacist confirms availability).

export const fold = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/(\d+(?:[.,]\d+)?)\s*(mg|mcg|ml|g|ui|iu|%)\b/g, "$1$2");

/** Each group: English, Spanish and brand spellings of the same thing (single words, folded). Avoid short words that
 *  appear inside other words ("tos" in "productos", "tempra" in "temprana"): names are matched by substring. */
const GROUPS: string[][] = [
  ["acetaminophen", "paracetamol", "tylenol"],
  ["ibuprofen", "ibuprofeno", "advil", "motrin"],
  ["naproxen", "naproxeno", "aleve", "flanax"],
  ["aspirin", "aspirina"],
  ["loratadine", "loratadina", "claritin", "clarityne"],
  ["cetirizine", "cetirizina", "zyrtec"],
  ["fexofenadine", "fexofenadina", "allegra"],
  ["diphenhydramine", "difenhidramina", "benadryl"],
  ["dimenhydrinate", "dimenhidrinato", "dramamine", "mareol"],
  ["loperamide", "loperamida", "imodium"],
  ["omeprazole", "omeprazol"],
  ["bismuth", "bismuto", "pepto"],
  ["hydrocortisone", "hidrocortisona"],
  ["amoxicillin", "amoxicilina"],
  ["azithromycin", "azitromicina"],
  ["ciprofloxacin", "ciprofloxacino"],
  ["metronidazole", "metronidazol"],
  ["sunscreen", "bloqueador", "sunblock", "fps", "spf"],
  ["repellent", "repelente"],
  ["electrolytes", "electrolitos", "electrolit", "suerox"],
  ["aloe", "sabila"],
  ["vitamin", "vitamina"],
  ["drops", "gotas"],
  ["tablets", "tabletas", "comprimidos"],
  ["capsules", "capsulas"],
  ["syrup", "jarabe"],
  ["cream", "crema"],
];
const INDEX = new Map<string, string[]>();
for (const g of GROUPS) for (const w of g) INDEX.set(w, g);

/** For each query word, the alternatives a product name may contain (the word itself first). */
export function queryTerms(q: string): string[][] {
  return fold(q).split(/\s+/).filter(Boolean).map((w) => {
    const u = w.match(/^(\d+(?:[.,]\d+)?)(mg|mcg|ml|g|ui|iu|%)$/); // "20mg" also matches "20/40 mg"
    return INDEX.get(w) ?? (u ? [w, `${u[1]}|${u[2]}`] : [w]);
  });
}

/** True when every query word (or one of its equivalents) appears in the folded name, or the word is the SKU. */
export function matches(terms: string[][], foldedName: string, sku?: string | null): boolean {
  const has = (a: string) => (a.includes("|") ? a.split("|").every((x) => foldedName.includes(x)) : foldedName.includes(a));
  return terms.every((alts) => alts.some(has) || (!!sku && sku.toLowerCase() === alts[0]));
}
