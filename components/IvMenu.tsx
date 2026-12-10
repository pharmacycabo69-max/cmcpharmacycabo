"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { BookDripButton } from "@/components/BookDripButton";
import type { IvDrip } from "@/lib/ivtherapy";

/**
 * IV drip menu with search, category filter and side-by-side comparison (up to 3).
 * Everything runs in the browser over the same list the page renders on the server, so every card is in the
 * initial HTML. What the visitor types never leaves the device and is never sent to analytics.
 */
const MAX_COMPARE = 3;
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

export function IvMenu({ drips }: { drips: IvDrip[] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [picked, setPicked] = useState<string[]>([]);
  const [warn, setWarn] = useState(false);

  const cats = useMemo(() => ["All", ...Array.from(new Set(drips.map((d) => d.category)))], [drips]);
  const shown = useMemo(() => {
    const terms = norm(q).split(/\s+/).filter(Boolean);
    return drips.filter((d) => {
      if (cat !== "All" && d.category !== cat) return false;
      const hay = norm(`${d.name} ${d.category} ${d.tagline} ${d.includes}`);
      return terms.every((t) => hay.includes(t));
    });
  }, [drips, q, cat]);

  const toggle = (id: string) => {
    setWarn(false);
    setPicked((p) => {
      if (p.includes(id)) return p.filter((x) => x !== id);
      if (p.length >= MAX_COMPARE) { setWarn(true); return p; }
      return [...p, id];
    });
  };
  const compared = picked.map((id) => drips.find((d) => d.id === id)).filter((d): d is IvDrip => !!d);

  return (
    <div>
      <div className="mt-8 hidden gap-4 sm:flex sm:items-end">
        <label className="flex-1 text-sm font-semibold">
          Search drips
          <input
            type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. hydration, flight, NAD+"
            className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 font-normal"
            autoComplete="off" spellCheck={false}
          />
        </label>
      </div>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        {cats.map((c) => (
          <button
            key={c} type="button" onClick={() => setCat(c)} aria-pressed={cat === c}
            className={`rounded-full border px-4 py-1.5 text-sm ${cat === c ? "border-brand bg-brand text-white" : "border-line bg-white"}`}
          >{c === "All" ? "All drips" : c}</button>
        ))}
      </div>

      {compared.length > 0 && (
        <div className="mt-6 rounded-2xl border border-line bg-white p-5" aria-live="polite">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-semibold">Compare drips</h3>
            <button type="button" className="text-sm underline" onClick={() => { setPicked([]); setWarn(false); }}>Clear</button>
          </div>
          {compared.length < 2 ? (
            <p className="mt-2 text-sm text-slate-600">Pick one more drip to compare.</p>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[480px] text-left text-sm">
                <thead><tr><th className="py-2 pr-3" scope="col"><span className="sr-only">Detail</span></th>{compared.map((d) => <th key={d.id} scope="col" className="py-2 pr-3">{d.name}</th>)}</tr></thead>
                <tbody>
                  <tr className="border-t border-line"><th scope="row" className="py-2 pr-3 font-medium">Price at hotel or villa</th>{compared.map((d) => <td key={d.id} className="py-2 pr-3">${d.priceUsd}</td>)}</tr>
                  <tr className="border-t border-line"><th scope="row" className="py-2 pr-3 font-medium">Category</th>{compared.map((d) => <td key={d.id} className="py-2 pr-3">{d.category}</td>)}</tr>
                  <tr className="border-t border-line"><th scope="row" className="py-2 pr-3 font-medium">About</th>{compared.map((d) => <td key={d.id} className="py-2 pr-3">{d.tagline}</td>)}</tr>
                  <tr className="border-t border-line"><th scope="row" className="py-2 pr-3 font-medium">Includes</th>{compared.map((d) => <td key={d.id} className="py-2 pr-3">{d.includes}</td>)}</tr>
                </tbody>
              </table>
              <p className="mt-3 text-xs text-slate-500">USD, taxes included. Our medical team confirms that a drip suits you before the session.</p>
            </div>
          )}
        </div>
      )}
      {warn && <p className="mt-3 text-sm text-red-700" role="alert">You can compare up to {MAX_COMPARE} drips.</p>}

      {shown.length === 0 ? (
        <p className="mt-8 text-slate-600">No drips match your search. Ask us on WhatsApp and we will help you choose.</p>
      ) : (
        <>
        {/* The same for every drip, so it is said once */}
        <ul className="mt-6 grid gap-x-6 gap-y-1.5 text-sm text-slate-700 sm:grid-cols-2 lg:flex lg:flex-wrap">
          {shown[0].benefits.map((b) => <li key={b} className="flex gap-2"><span aria-hidden className="font-bold text-brand">✓</span>{b}</li>)}
        </ul>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-3">
          {shown.map((d) => (
            <li key={d.id} className="relative flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition hover:shadow-lg hover:shadow-navy/10">
              <Image src={d.image} alt={d.alt} width={768} height={768} loading="lazy" sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 112px" className="absolute left-4 top-4 h-20 w-20 rounded-xl object-cover sm:static sm:aspect-[16/10] sm:h-auto sm:w-full sm:rounded-none" />
              <div className="flex flex-1 flex-col p-4 sm:p-5">
                <div className="min-h-20 pl-24 sm:min-h-0 sm:pl-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-brand">{d.category}</p>
                  <div className="mt-0.5 flex items-baseline justify-between gap-3">
                    <h3 className="text-lg font-bold leading-snug text-navy">{d.name}</h3>
                    <p className="whitespace-nowrap text-lg font-bold text-navy">{d.from && <span className="mr-1 text-xs font-normal text-slate-500">From</span>}${d.priceUsd}</p>
                  </div>
                  <p className="mt-1 text-sm leading-snug text-slate-600">{d.tagline}</p>
                </div>
                <p className="mb-4 mt-3 text-sm text-slate-700"><strong>Includes:</strong> {d.includes}</p>
                <div className="mt-auto flex items-center gap-4">
                  <BookDripButton id={d.id} className="btn btn-primary flex-1 sm:flex-none" />
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={picked.includes(d.id)} onChange={() => toggle(d.id)} />
                    Compare
                  </label>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-slate-500">Drip images are illustrations.</p>
        </>
      )}
    </div>
  );
}
