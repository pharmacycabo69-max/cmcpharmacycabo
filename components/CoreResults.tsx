import type { CoreSearch } from "@/lib/coreSearch";

/** Results from the central catalog (/tienda). Prescription products show a badge and lead to a video consultation there. */
export function CoreResults({ term, r }: { term: string; r: CoreSearch }) {
  const all = `/tienda?${new URLSearchParams({ q: term })}`;
  // /tienda is a rewrite to the central catalog: plain links, not next/link.
  if (!r) {
    return (
      <div className="mt-4 max-w-2xl rounded-xl bg-white p-4 ring-1 ring-line">
        <a className="btn btn-primary" href={all}>Search “{term}” in the full catalog</a>
        <p className="mt-2 text-sm text-slate-600">Every product we carry, including prescription medicines (those only with a video consultation).</p>
      </div>
    );
  }
  return (
    <section className="mt-10" aria-labelledby="s-core">
      <div className="flex items-end justify-between gap-4">
        <h2 id="s-core" className="text-lg font-semibold text-navy">Full catalog <span className="font-normal text-slate-500">({r.total.toLocaleString()} found)</span></h2>
        {r.total > 0 && <a href={all} className="text-sm font-semibold text-brand hover:underline">See all →</a>}
      </div>
      {r.items.length > 0 ? (
        <ul className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {r.items.map((i) => (
            <li key={i.path}>
              <a href={i.path} className="card card-hover flex h-full flex-col overflow-hidden">
                <span className="flex aspect-square items-center justify-center bg-white p-3">
                  {i.image
                    // eslint-disable-next-line @next/next/no-img-element
                    ? <img src={i.image} alt="" loading="lazy" referrerPolicy="no-referrer" className="max-h-full max-w-full object-contain" />
                    : <span aria-hidden className="text-4xl text-brand/30">✚</span>}
                </span>
                <span className="flex flex-1 flex-col gap-1 border-t border-line p-3">
                  <span className="line-clamp-2 text-sm font-medium leading-snug text-navy">{i.name}</span>
                  {i.presentation && <span className="line-clamp-1 text-xs text-slate-500">{i.presentation}</span>}
                  <span className="mt-auto flex items-center justify-between gap-2 pt-1 text-sm">
                    <span className="font-semibold text-navy">{i.price ?? "Request a quote"}</span>
                    {i.rx && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-900">℞ Prescription</span>}
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-slate-600">No match in the full catalog either.</p>
      )}
      <p className="mt-3 text-xs text-slate-500">Prescription medicines are shown for reference: they need a prescription, and a video consultation is offered. Availability is confirmed by a pharmacist.</p>
    </section>
  );
}
