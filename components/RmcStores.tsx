import { RMC_STORES } from "@/lib/rmc";

/** Compact list of the five walk-in stores: name, short reference and a direct link to each store page on rmcpharmacy.com. */
export function RmcStores() {
  return (
    <section id="stores" className="mt-14 scroll-mt-20" aria-labelledby="rmc-stores">
      <h2 id="rmc-stores" className="text-2xl font-bold tracking-tight">Visit a pharmacy in Cabo San Lucas</h2>
      <p className="mt-1 text-slate-600">Prefer to walk in? Hours and directions of each store are on the RMC Pharmacy website.</p>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {RMC_STORES.map((s) => (
          <li key={s.slug}>
            <a href={s.url} target="_blank" rel="noopener" className="block h-full rounded-2xl border border-line bg-white p-4 transition hover:border-brand">
              <span className="block font-semibold text-navy">{s.name}</span>
              <span className="mt-0.5 block text-sm text-slate-600">{s.where}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** One discreet line with the same five links (home page). */
export function RmcStoreLinks() {
  return (
    <p className="mt-6 text-sm leading-7 text-slate-600">
      Store hours and directions on rmcpharmacy.com:{" "}
      {RMC_STORES.map((s, i) => (
        <span key={s.slug}>{i > 0 && " · "}<a href={s.url} target="_blank" rel="noopener" className="font-medium text-brand">{s.name}</a></span>
      ))}
    </p>
  );
}
