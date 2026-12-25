// Plan V4, punto 1 (dueño, 2026-12-24): el buscador del sitio también busca en el catálogo central (Pharmacy Inventory
// Core), el mismo que se ve en /tienda. Solo datos públicos de la tienda de CMC: nombre, presentación, precio aprobado,
// si pide receta y foto con crédito. Sin llaves, sin analítica; lo escrito no se guarda. Si el sistema central no
// responde, la búsqueda sigue con el catálogo del sitio.
export const CORE_STORE = "https://pharmacy-inventory-core.vercel.app/store/cmc";

export type CoreHit = { name: string; presentation: string | null; price: string | null; rx: boolean; path: string; image: string | null };
export type CoreSearch = { total: number; items: CoreHit[] } | null;

/** Path on this site for a core address (the core links to cmcpharmacycabo.com; this site serves www). */
export function sitePath(url: string): string | null {
  try {
    const u = new URL(url);
    if (!/^(www\.)?cmcpharmacycabo\.com$/.test(u.hostname) || !u.pathname.startsWith("/tienda")) return null;
    return u.pathname + u.search;
  } catch { return null; }
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

export async function coreSearch(q: string, limit = 8, fetchImpl: typeof fetch = fetch): Promise<CoreSearch> {
  const term = q.trim().slice(0, 80);
  if (term.length < 2) return null;
  try {
    // POST: what was typed goes in the body, never in an address or a log (same rule as RMC)
    const res = await fetchImpl(`${CORE_STORE}/suggest`, {
      method: "POST", cache: "no-store", signal: AbortSignal.timeout(5000),
      headers: { Accept: "application/json", "Content-Type": "application/json" }, body: JSON.stringify({ q: term, limit }),
    });
    if (!res.ok) return null;
    const body = (await res.json()) as { total?: number; items?: Array<Record<string, unknown>> };
    if (!Array.isArray(body.items)) return null;
    const items: CoreHit[] = [];
    for (const i of body.items) {
      const path = typeof i.url === "string" ? sitePath(i.url) : null;
      if (!path || typeof i.name !== "string") continue;
      items.push({
        name: i.name, path, rx: i.rx === true,
        // the core repeats the supplier name as the presentation when it has none of its own
        presentation: typeof i.presentation === "string" && norm(i.presentation) !== norm(i.name) ? i.presentation : null,
        price: typeof i.price === "string" ? i.price : null,
        image: typeof i.image === "string" && i.image.startsWith("https://") ? i.image : null,
      });
    }
    return { total: typeof body.total === "number" ? body.total : items.length, items };
  } catch { return null; }
}
