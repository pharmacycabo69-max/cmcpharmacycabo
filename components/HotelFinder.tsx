"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ZONES, type ZoneId } from "@/lib/booking";
import { saveStay } from "@/lib/stay";

type Hotel = { slug: string; name: string; zone: ZoneId | "" };

const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

/**
 * Choose a city or search a hotel, then go to the catalog with the hotel remembered (lib/stay), so the pharmacy
 * request is already filled in. A hotel that is not listed can be typed in; WhatsApp stays as a fallback.
 */
/** `limit`: hotels shown before the guest searches or picks an area (the rest are one search away). */
export function HotelFinder({ hotels, whatsapp, limit }: { hotels: Hotel[]; whatsapp: string; limit?: number }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [zone, setZone] = useState<ZoneId | "">("");
  const [otherZone, setOtherZone] = useState<ZoneId | "">("");
  const list = useMemo(() => {
    const n = fold(q.trim());
    return hotels.filter((h) => (!zone || h.zone === zone) && (!n || fold(h.name).includes(n)));
  }, [q, zone, hotels]);
  const typed = q.trim();
  const cut = limit && !typed && !zone ? list.slice(0, limit) : list;
  const order = (name: string, z: ZoneId | "", slug?: string) => { saveStay({ name, zone: z, slug }); router.push("/shop"); };
  const msg = `${whatsapp}?text=${encodeURIComponent(`Hi! I need a pharmacy delivery to ${typed || "my hotel"} in Cabo.`)}`;
  const chip = (on: boolean) => `rounded-full border-2 px-3.5 py-2 text-sm font-semibold transition ${on ? "border-brand bg-brand-soft text-brand-dark" : "border-line bg-white text-slate-700 hover:border-brand"}`;

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by area">
        <button type="button" className={chip(!zone)} aria-pressed={!zone} onClick={() => setZone("")}>All areas</button>
        {ZONES.map((z) => <button key={z.id} type="button" className={chip(zone === z.id)} aria-pressed={zone === z.id} onClick={() => setZone(z.id)}>{z.label}</button>)}
      </div>
      <label htmlFor="hotel-q" className="sr-only">Search your hotel</label>
      <div className="relative mt-4">
        <svg aria-hidden viewBox="0 0 24 24" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
        <input id="hotel-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type your hotel, villa or area…" autoComplete="off"
          className="w-full rounded-2xl border border-slate-300 bg-white py-4 pl-12 pr-4 text-base shadow-sm outline-none transition focus:border-brand focus:ring-4 focus:ring-teal-100" />
      </div>
      <p className="mt-2 text-sm text-slate-500" aria-live="polite">{cut.length < list.length ? `${cut.length} of ${hotels.length} hotels shown: search yours or pick an area` : `${list.length} of ${hotels.length} hotel pages shown`}</p>

      {cut.length > 0 && (
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {cut.map((h) => (
            <li key={h.slug} className="flex h-full flex-col rounded-2xl border border-line bg-white p-4">
              <Link href={`/${h.slug}`} className="font-semibold hover:text-brand">{h.name}</Link>
              <span className="mt-0.5 text-xs text-slate-500">{ZONES.find((z) => z.id === h.zone)?.label}</span>
              <button type="button" onClick={() => order(h.name, h.zone, h.slug)} className="btn btn-primary mt-3 !py-2 text-sm">Order pharmacy here</button>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-5 rounded-2xl border border-teal-200 bg-brand-soft p-5">
        <p className="font-semibold">Not on the list? Tell us where you are staying</p>
        <p className="mt-1 text-sm text-slate-600">Hotels, villas, vacation rentals and homes in Cabo San Lucas, San José del Cabo or the Tourist Corridor. We confirm whether we can deliver and where to meet you.</p>
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Area of your place">
          {ZONES.map((z) => <button key={z.id} type="button" className={chip(otherZone === z.id)} aria-pressed={otherZone === z.id} onClick={() => setOtherZone(z.id)}>{z.label}</button>)}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" disabled={!typed || !otherZone} onClick={() => order(typed, otherZone)} className="btn btn-primary disabled:opacity-50">
            {typed ? `Order pharmacy for “${typed.slice(0, 40)}”` : "Type your place above"}
          </button>
          <a href={msg} target="_blank" rel="noopener" className="btn btn-outline">Ask on WhatsApp</a>
        </div>
        {typed && !otherZone && <p className="mt-2 text-xs text-slate-500">Choose the area to continue.</p>}
      </div>
    </div>
  );
}
