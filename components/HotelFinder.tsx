"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useMemo, useRef, useState } from "react";
import { ZONES, type ZoneId } from "@/lib/booking";
import { saveStay, useStay, type Stay } from "@/lib/stay";
import { coverage, fold, searchStays, type StayEntry, type StayKind as Kind } from "@/lib/stays";

type Item = StayEntry;
const zoneName = (z: ZoneId | "") => ZONES.find((x) => x.id === z)?.label ?? "";
/** Neighborhood and area under a name, without repeating the area ("Corridor · Tourist Corridor"). */
const where = (h: Item, area = zoneName(h.zone)) => [h.also && !area.includes(h.also) ? h.also : "", area].filter(Boolean).join(" · ");
const KINDS: { id: Kind | ""; label: string }[] = [{ id: "", label: "All" }, { id: "hotel", label: "Hotels & resorts" }, { id: "area", label: "Villas & Airbnb" }, { id: "regional", label: "Other destinations" }];
const badge = (k: Kind, long = false) => (k === "hotel" ? "Hotel" : k === "area" ? (long ? "Villas & Airbnb" : "Villas") : long ? "Ask first" : "Region");

/** Where a remembered stay is used next: pharmacy (catalog → request), IV booking and the home or hotel doctor (service area only). */
const NEXT = [
  { href: "/shop", label: "Order pharmacy here" },
  { href: "/iv-therapy#drips", label: "IV Therapy" },
  { href: "/hotel-doctor-cabo#book-home-visit", label: "Home Doctor" },
];

/**
 * Hotel finder (pharmacy delivery, home page, delivery areas): instant search with suggestions, filters by area
 * (Cabo San Lucas, Tourist Corridor, San José del Cabo) and by type (hotels, villa/Airbnb neighborhoods, other
 * destinations). Choosing a place remembers it in this browser only (lib/stay), and the pharmacy request, the IV
 * booking and the doctor booking start with it filled in. Regional destinations and places in an unknown area start a
 * delivery check (pending, confirmed by our team before anything is booked); WhatsApp stays as a fallback. Typed text goes nowhere except the WhatsApp message the guest opens.
 */
export function HotelFinder({ whatsapp, limit }: { whatsapp: string; limit?: number }) {
  const router = useRouter();
  const stay = useStay();
  const uid = useId();
  const [q, setQ] = useState("");
  const [zone, setZone] = useState<ZoneId | "">("");
  const [kind, setKind] = useState<Kind | "">("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [otherZone, setOtherZone] = useState<ZoneId | "other" | "">("");
  const input = useRef<HTMLInputElement>(null);

  const n = fold(q);
  // One list for the finder, the bookings and the Concierge (lib/stays): accents, aliases and word starts
  const list = useMemo(() => searchStays(q, zone).filter((h) => !kind || h.kind === kind), [q, zone, kind]);
  const suggestions = n ? list.slice(0, 7) : [];
  const typed = q.trim();
  const filtered = !!(typed || zone || kind);
  const cut = limit && !filtered ? list.filter((h) => h.page).slice(0, limit) : list;

  /** Book: the service area. Check: our team confirms first (regional or unknown area); nothing is booked online. */
  const toStay = (h: Item): Stay => ({ id: h.id, name: h.name, zone: h.zone, slug: h.page, place: h.place, status: coverage(h, "pharmacy") === "check" ? "check" : undefined });
  const order = (s: Stay) => { saveStay(s); router.push(s.status === "check" ? "/request" : "/shop"); };
  const pick = (h: Item) => { setQ(h.name); setOpen(false); setActive(-1); saveStay(toStay(h)); };
  const ask = (name: string) => `${whatsapp}?text=${encodeURIComponent(`Hi! I'm staying in ${name}. Can you deliver medicine or send a doctor there?`)}`;
  const msg = `${whatsapp}?text=${encodeURIComponent(`Hi! I need a pharmacy delivery to ${typed || "my hotel"} in Cabo.`)}`;
  const check = stay?.status === "check";
  const chip = (on: boolean) => `min-h-11 rounded-full border px-4 text-sm font-semibold transition ${on ? "border-brand bg-brand text-white shadow-sm shadow-brand/30" : "border-line bg-white text-slate-700 hover:border-brand hover:text-brand"}`;

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!suggestions.length) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setActive((a) => (a + 1) % suggestions.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => (a <= 0 ? suggestions.length - 1 : a - 1)); }
    else if (e.key === "Enter" && open && active >= 0) { e.preventDefault(); pick(suggestions[active]); }
    else if (e.key === "Escape") { setOpen(false); setActive(-1); }
  };

  return (
    <div className="text-navy">
      {stay && (
        <div className="mb-4 rounded-[18px] border border-teal-200 bg-brand-soft p-4" aria-live="polite">
          <p className="text-sm text-slate-700">{check ? "Delivery check: " : "Your stay: "}<strong className="text-navy">{stay.name}</strong>{stay.zone ? ` · ${zoneName(stay.zone)}` : ""}{" "}
            <button type="button" onClick={() => { setQ(""); input.current?.focus(); }} className="ml-1 min-h-9 font-semibold text-brand underline">Edit</button>
            <button type="button" onClick={() => saveStay(null)} className="ml-3 min-h-9 font-semibold text-slate-500 underline hover:text-red-700">Remove</button></p>
          <p className="mt-0.5 text-xs text-slate-500">{check
            ? "Pending: our team confirms whether we can deliver there, the fee and the timing before anything else. Doctor and IV visits there need our confirmation too."
            : "Remembered on this device for pharmacy, IV therapy and home doctor bookings. We confirm access and the hand-off point with you."}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {check
              ? <><Link href="/request" className="btn btn-primary !min-h-11 !py-2 text-sm">Continue the delivery check</Link><a href={ask(stay.name)} target="_blank" rel="noopener" className="btn btn-outline !min-h-11 !py-2 text-sm">Ask on WhatsApp</a></>
              : NEXT.map((x, i) => <Link key={x.href} href={x.href} className={`btn !min-h-11 !py-2 text-sm ${i === 0 ? "btn-primary" : "btn-outline"}`}>{x.label}</Link>)}
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by area">
        <button type="button" className={chip(!zone)} aria-pressed={!zone} onClick={() => setZone("")}>All areas</button>
        {ZONES.map((z) => <button key={z.id} type="button" className={chip(zone === z.id)} aria-pressed={zone === z.id} onClick={() => setZone(z.id)}>{z.label}</button>)}
      </div>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1" role="group" aria-label="Type of place">
        {KINDS.map((k) => (
          <button key={k.id || "all"} type="button" aria-pressed={kind === k.id} onClick={() => setKind(k.id)}
            className={`min-h-10 border-b-2 text-[13px] font-semibold ${kind === k.id ? "border-brand text-brand" : "border-transparent text-slate-500 hover:text-brand"}`}>{k.label}</button>
        ))}
      </div>

      <div className="relative mt-3">
        <label htmlFor={`${uid}-q`} className="sr-only">Search your hotel, villa or area</label>
        <svg aria-hidden viewBox="0 0 24 24" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
        <input ref={input} id={`${uid}-q`} type="search" value={q} autoComplete="off" placeholder="Type your hotel, villa or area…"
          role="combobox" aria-expanded={open && suggestions.length > 0} aria-controls={`${uid}-list`} aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${uid}-o${active}` : undefined}
          onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(-1); }} onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 150)} onKeyDown={onKey}
          className="w-full rounded-2xl border border-slate-300 bg-white py-4 pl-12 pr-4 text-base shadow-sm outline-none transition focus:border-brand focus:ring-4 focus:ring-teal-100" />
        {open && suggestions.length > 0 && (
          <ul id={`${uid}-list`} role="listbox" aria-label="Suggestions" className="absolute inset-x-0 top-full z-30 mt-1.5 overflow-hidden rounded-2xl border border-line bg-white shadow-xl shadow-navy/10">
            {suggestions.map((h, i) => (
              <li key={h.id} id={`${uid}-o${i}`} role="option" aria-selected={i === active}
                onMouseDown={(e) => { e.preventDefault(); pick(h); }}
                className={`flex min-h-12 cursor-pointer items-center justify-between gap-3 px-4 py-2 text-sm ${i === active ? "bg-brand-soft" : "hover:bg-surface"}`}>
                <span className="min-w-0"><span className="block truncate font-semibold text-navy">{h.name}</span><span className="block truncate text-xs text-slate-500">{where(h, h.kind === "regional" ? "Ask first" : zoneName(h.zone))}</span></span>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${h.kind === "regional" ? "bg-amber-50 text-amber-800" : "bg-brand-soft text-brand"}`}>{badge(h.kind)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <p className="mt-2 text-sm text-slate-500" aria-live="polite">
        {typed && !list.length ? `No match for “${typed.slice(0, 40)}”. Add it below and we confirm it with you.` : cut.length < list.length ? `Showing ${cut.length} of ${list.length}: search yours or pick an area.` : `${list.length} ${list.length === 1 ? "place" : "places"}.`} Names only describe where you stay: no affiliation with any property.
      </p>

      {cut.length > 0 && (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {cut.map((h) => (
            <li key={h.id} className="flex h-full flex-col rounded-[18px] border border-line bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-brand hover:shadow-md">
              <div className="flex items-start justify-between gap-2">
                {h.page ? <Link href={`/${h.page}`} className="font-semibold leading-snug hover:text-brand">{h.name}</Link> : <span className="font-semibold leading-snug">{h.name}</span>}
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${h.kind === "regional" ? "bg-amber-50 text-amber-800" : "bg-brand-soft text-brand"}`}>{badge(h.kind, true)}</span>
              </div>
              <span className="mb-3 mt-0.5 text-xs text-slate-500">{where(h)}</span>
              {h.kind === "regional" ? (
                <>
                  <p className="mb-3 text-xs leading-relaxed text-slate-600">Outside our usual delivery area. We check the route, fee and timing first; doctor and IV visits there need our confirmation.</p>
                  <button type="button" onClick={() => order(toStay(h))} className="btn btn-outline mt-auto !min-h-11 !py-2 text-sm">Request delivery check</button>
                </>
              ) : (
                <button type="button" onClick={() => order(toStay(h))} className="btn btn-primary mt-auto !min-h-11 !py-2 text-sm">Order pharmacy here</button>
              )}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-5 rounded-[18px] border border-teal-200 bg-brand-soft p-5">
        <p className="font-semibold">Not on the list? Tell us where you are staying</p>
        <p className="mt-1 text-sm text-slate-600">Hotels, villas, vacation rentals and homes in Cabo San Lucas, San José del Cabo or the Tourist Corridor. We confirm whether we can deliver and where to meet you.</p>
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Area of your place">
          {ZONES.map((z) => <button key={z.id} type="button" className={chip(otherZone === z.id)} aria-pressed={otherZone === z.id} onClick={() => setOtherZone(z.id)}>{z.label}</button>)}
          <button type="button" className={chip(otherZone === "other")} aria-pressed={otherZone === "other"} onClick={() => setOtherZone("other")}>Elsewhere / not sure</button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" disabled={!typed || !otherZone} onClick={() => order(otherZone === "other" ? { name: typed, zone: "", place: "villa", status: "check" } : { name: typed, zone: otherZone as ZoneId, place: "villa" })} className="btn btn-primary disabled:opacity-50">
            {!typed ? "Type your place above" : otherZone === "other" ? `Request delivery check for “${typed.slice(0, 32)}”` : `Order pharmacy for “${typed.slice(0, 40)}”`}
          </button>
          <a href={msg} target="_blank" rel="noopener" className="btn btn-outline">Ask on WhatsApp</a>
        </div>
        {typed && !otherZone && <p className="mt-2 text-xs text-slate-500">Choose the area to continue.</p>}
      </div>
    </div>
  );
}
