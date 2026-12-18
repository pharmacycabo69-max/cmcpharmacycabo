"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { MAX_QTY, clearRequest, newRequestId, setQty, useRequest, type RequestItem } from "@/lib/request";
import { trackOnce } from "@/lib/track";
import { readStay } from "@/lib/stay";
import { zoneLabel } from "@/lib/booking";
import { PHARMACY_PROMO, promoActive } from "@/lib/promo";
import { usePromo } from "@/lib/use-promo";
import { useCampaign } from "@/lib/use-campaign";
import { isEligible } from "@/lib/campaigns";
import { DoctorFirst } from "@/components/DoctorFirst";

const WA_NUMBER = "5216242261023"; // bot line (V4 §4)
const AREAS = ["Cabo San Lucas", "Tourist Corridor", "San José del Cabo", "Other / not sure"];
/** Outside the service area or area unknown: the request is a delivery check, confirmed by our team before anything else. */
const CHECK_AREA = AREAS[3];
const CHECK_LINE = "Delivery check: PENDING — confirm route, fee and timing with the client first";
const WINDOWS = ["As soon as possible", "Morning (8 am – 12 pm)", "Afternoon (12 – 6 pm)", "Evening (6 – 11:30 pm)"];
const LAST = "cmc-request-last";

type Contact = { name: string; phone: string; area: string; place: string; window: string; rx: "" | "have" | "need" | "none"; instructions: string };
type Sent = { id: string; createdAt: string; items: RequestItem[]; list?: string; contact: Contact; opened: boolean; registered?: boolean };

/** Registers the request with the team (email with the reference). Names and prices are re-read on the server. */
async function register(s: Sent): Promise<boolean> {
  try {
    const r = await fetch("/api/pharmacy/request", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: s.id, items: s.items.map((i) => ({ id: i.id, qty: i.qty, rx: i.rx })), list: s.list ?? "", contact: s.contact }),
    });
    return r.ok && (await r.json()).ok === true;
  } catch { return false; }
}

const money = (n: number) => `$${n.toFixed(2)}`;

function message(s: Sent) {
  const c = s.contact;
  const lines = [
    `Pharmacy request ${s.id}`,
    ...s.items.map((i) => `• ${i.qty} × ${i.name}${i.price > 0 ? ` (${money(i.price)} each)` : " (price on request)"}${i.rx ? " ℞" : ""}`),
    ...(s.list ? s.list.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => `• ${l}`) : []),
    "",
    `Name: ${c.name}`,
    `Phone: ${c.phone}`,
    `Delivery: ${c.place}, ${c.area}`,
    `When: ${c.window}`,
  ];
  if (c.area === CHECK_AREA) lines.push(CHECK_LINE);
  if (s.items.some((i) => i.rx)) lines.push(`Prescription: ${c.rx === "have" ? "I have one and will send a photo here" : "I need a doctor consultation"}`);
  if (c.instructions) lines.push(`Delivery instructions: ${c.instructions}`);
  if (promoActive(Date.parse(s.createdAt))) lines.push(`Promo: ${PHARMACY_PROMO.pct}% off pharmacy this month`);
  lines.push("", "Please confirm availability, total and delivery time.");
  return lines.join("\n");
}

export function RequestView() {
  const items = useRequest();
  const [c, setC] = useState<Contact>({ name: "", phone: "", area: AREAS[0], place: "", window: WINDOWS[0], rx: "", instructions: "" });
  const [list, setList] = useState(""); // medicines typed by the client (no need to find them in the catalog)
  const [err, setErr] = useState("");
  const [sent, setSent] = useState<Sent | null>(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const sending = useRef(false); // synchronous guard: a double tap fires twice before React re-renders
  const fromStay = useRef({ place: "", area: "" }); // the remembered stay that filled the form (cleared if the area changes)

  useEffect(() => {
    try { const v = localStorage.getItem(LAST); if (v) setSent(JSON.parse(v)); } catch { /* nothing saved */ }
    // Hotel chosen on a hotel page or /delivery-areas: the guest does not type it again
    const stay = readStay();
    // A delivery check (regional or unknown area) keeps its destination and is marked as pending, never as a delivery
    if (stay) setC((p) => {
      if (p.place) return p;
      const area = stay.status === "check" ? CHECK_AREA : AREAS.includes(zoneLabel(stay.zone)) ? zoneLabel(stay.zone) : p.area;
      fromStay.current = { place: stay.name, area };
      return { ...p, place: stay.name, area };
    });
    setReady(true);
  }, []);
  const save = (s: Sent | null) => {
    setSent(s);
    try { if (s) localStorage.setItem(LAST, JSON.stringify(s)); else localStorage.removeItem(LAST); } catch { /* private mode */ }
  };

  const promo = usePromo();
  const campaign = useCampaign();
  const hasRx = items.some((i) => i.rx);
  const priced = items.filter((i) => i.price > 0);
  const subtotal = priced.reduce((s, i) => s + i.price * i.qty, 0);
  const count = items.reduce((s, i) => s + i.qty, 0);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending.current) return; // one tap = one request
    if (!items.length && list.trim().length < 2) return setErr("Please write the medicines you need, or add products from the catalog.");
    if (!c.name.trim()) return setErr("Please enter your name.");
    if (c.phone.replace(/\D/g, "").length < 8) return setErr("Please enter a WhatsApp or phone number we can reach.");
    if (!c.place.trim()) return setErr("Please tell us your hotel and room, villa or address.");
    if (hasRx && !c.rx) return setErr("Some items need a prescription: tell us whether you have one or need a doctor.");
    setErr(""); setBusy(true); sending.current = true;
    const s: Sent = { id: newRequestId(), createdAt: new Date().toISOString(), items, list: list.trim(), contact: { ...c, name: c.name.trim(), place: c.place.trim() }, opened: false };
    s.registered = await register(s);
    if (s.registered) trackOnce(`pharm-${s.id}`, "pharmacy_request_sent", { service: "pharmacy", transaction_id: s.id }); // no products, no personal data
    // Seasonal campaign: a sent request with a participating product (or any request when the offer covers the whole pharmacy) (campaign id + reference only, no products)
    if (s.registered && campaign && (campaign.eligibleProductIds.length === 0 ? items.length > 0 || !!list.trim() : items.some((i) => isEligible(campaign, i.id)))) trackOnce(`camp-${s.id}`, "seasonal_campaign_conversion", { campaign: campaign.id, transaction_id: s.id });
    save(s); setBusy(false); sending.current = false;
    window.scrollTo({ top: 0 });
  };

  if (!ready) return <div className="mt-10 h-48 animate-pulse rounded-2xl bg-surface" aria-hidden />;

  if (sent) {
    const href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message(sent))}`;
    const steps: [string, string, boolean][] = [
      ["Request created", `Reference ${sent.id}`, true],
      ["Received by our pharmacy team", sent.registered ? "Our team has your request under this reference." : "We couldn’t register it online: please send it on WhatsApp.", !!sent.registered],
      ["Sent on WhatsApp", sent.opened ? "Opened WhatsApp: make sure you pressed Send, so we can reply in the chat." : "Tap the button so we can reply in the chat.", sent.opened],
      ["Pharmacist review", "Availability, prescription check and total price.", false],
      ["Confirmation & payment", "We confirm the total and how to pay before we go.", false],
      ["Delivery", "To your hotel, villa or home.", false],
    ];
    return (
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_22rem]">
        <section className="card p-6 md:p-8" aria-labelledby="req-ready">
          <p className="eyebrow">Your reference</p>
          <h2 id="req-ready" className="mt-1 font-display text-3xl font-bold text-navy">{sent.id}</h2>
          <p className="mt-3 text-slate-600">Your request is ready. <strong>It is not an order yet and nothing has been charged.</strong> Send it to our team on WhatsApp: a pharmacist replies with availability, prescription requirements and the total.</p>
          <a href={href} target="_blank" rel="noopener" onClick={() => save({ ...sent, opened: true })} className="btn btn-wa mt-6 w-full !py-4 text-base sm:w-auto">
            {sent.opened ? "Open WhatsApp again" : "Send request on WhatsApp"}
          </a>
          {sent.contact.rx === "need" && <DoctorFirst className="mt-6" newTab title="Next: book the doctor" text="You told us you need a consultation for your prescription items. Book it now; your pharmacy request stays saved here." />}
          <ol className="mt-8 space-y-0">
            {steps.map(([t, d, done], i) => (
              <li key={t} className="relative flex gap-4 pb-6 last:pb-0">
                {i < steps.length - 1 && <span aria-hidden className="absolute left-[11px] top-7 h-[calc(100%-1.75rem)] w-px bg-line" />}
                <span aria-hidden className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${done ? "bg-brand text-white" : "border border-line bg-white text-navy/40"}`}>{done ? "✓" : i + 1}</span>
                <div><p className={`font-semibold ${done ? "text-navy" : "text-navy/60"}`}>{t}<span className="sr-only">{done ? " (done)" : " (pending)"}</span></p><p className="text-sm text-slate-500">{d}</p></div>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-xs text-slate-500">This page only shows what happened on this device. Our team confirms each step in the WhatsApp chat.</p>
        </section>
        <aside className="card h-fit p-6">
          <h3 className="font-semibold text-navy">Summary</h3>
          <ul className="mt-3 divide-y divide-line text-sm">
            {sent.items.map((i) => <li key={i.id} className="flex justify-between gap-3 py-2"><span>{i.qty} × {i.name}</span>{i.rx && <span className="text-amber-800">℞</span>}</li>)}
          </ul>
          {sent.list && <p className="mt-3 whitespace-pre-line text-sm text-slate-700">{sent.list}</p>}
          <p className="mt-3 text-sm text-slate-600">{sent.contact.place}, {sent.contact.area} · {sent.contact.window}</p>
          <div className="mt-6 grid gap-2">
            <button type="button" className="btn btn-outline" onClick={() => { setC(sent.contact); setList(sent.list ?? ""); save(null); }}>Edit this request</button>
            <button type="button" className="text-sm font-semibold text-brand hover:underline" onClick={() => { clearRequest(); setList(""); save(null); }}>Start a new request</button>
          </div>
        </aside>
      </div>
    );
  }

  const listField = (
    <div>
      <label htmlFor="r-list" className="text-sm font-medium text-navy">{items.length ? <>Anything else? <span className="font-normal text-slate-500">(optional)</span></> : "Medicines or products you need"}</label>
      <textarea id="r-list" rows={items.length ? 2 : 5} maxLength={1000} className="field mt-1 text-base" placeholder={"One per line, with dose and quantity.\ne.g. Sunscreen SPF 50, 1"} value={list} onChange={(e) => setList(e.target.value)} />
      <p className="mt-1 text-xs text-slate-500">Only product names: please don&apos;t include symptoms or health details. A pharmacist tells you if anything needs a prescription.</p>
    </div>
  );

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_24rem]">
      {items.length === 0 ? (
        <div className="h-fit space-y-5">
        <section aria-labelledby="req-list" className="card p-6">
          <h2 id="req-list" className="mb-4 font-semibold text-navy">What do you need?</h2>
          {listField}
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
            <Link href="/shop" className="text-brand hover:underline">Choose from the catalog</Link>
            <a href={`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent("Hi! I'd like to check availability of some medicines.")}`} target="_blank" rel="noopener" className="text-brand hover:underline">Send a photo on WhatsApp</a>
          </div>
        </section>
        <DoctorFirst newTab />
        </div>
      ) : (
      <section aria-labelledby="req-items" className="card overflow-hidden">
        <h2 id="req-items" className="border-b border-line px-6 py-4 font-semibold text-navy">{count} item{count === 1 ? "" : "s"} in your request</h2>
        <ul className="divide-y divide-line">
          {items.map((i) => (
            <li key={i.id} className="flex gap-4 px-6 py-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border border-line bg-white p-1">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {i.img ? <img src={i.img} alt="" width={64} height={64} className="h-full w-full object-contain" /> : <span className="text-navy/20">+</span>}
              </div>
              <div className="min-w-0 flex-1">
                <Link href={`/product/${i.slug}`} className="line-clamp-2 text-sm font-medium text-navy hover:text-brand">{i.name}</Link>
                <p className="mt-1 text-sm text-slate-600">{i.price > 0 ? `${money(i.price)} each` : "Price on request"}{i.rx && <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-semibold text-amber-900">℞ Prescription</span>}</p>
                <div className="mt-2 flex items-center gap-2">
                  <label className="sr-only" htmlFor={`q-${i.id}`}>Quantity for {i.name}</label>
                  <button type="button" aria-label={`One less ${i.name}`} onClick={() => setQty(i.id, i.qty - 1)} className="h-8 w-8 rounded-lg border border-line text-navy hover:border-brand">−</button>
                  <input id={`q-${i.id}`} inputMode="numeric" value={i.qty} onChange={(e) => setQty(i.id, Math.max(0, Math.min(MAX_QTY, Number(e.target.value.replace(/\D/g, "")) || 0)))} className="h-8 w-12 rounded-lg border border-line text-center text-sm" />
                  <button type="button" aria-label={`One more ${i.name}`} onClick={() => setQty(i.id, i.qty + 1)} disabled={i.qty >= MAX_QTY} className="h-8 w-8 rounded-lg border border-line text-navy hover:border-brand disabled:opacity-40">+</button>
                  <button type="button" onClick={() => setQty(i.id, 0)} className="ml-2 text-xs font-medium text-slate-500 hover:text-red-700">Remove</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <div className="space-y-1 border-t border-line bg-surface px-6 py-4 text-sm">
          {priced.length > 0 && <p className="flex justify-between font-semibold text-navy"><span>Catalog subtotal{priced.length < items.length ? " (priced items)" : ""}</span><span>{money(subtotal)}</span></p>}
          {promo && <p className="rounded-lg bg-brand-soft px-3 py-2 font-semibold text-brand-dark">{PHARMACY_PROMO.pct}% off pharmacy this month: the pharmacist applies it to your confirmed total.</p>}
          <p className="text-slate-600">Catalog prices are a reference. The pharmacist confirms availability, final price and delivery fee (free on orders of $99 or more) before anything is charged.</p>
        </div>
        <div className="px-6 py-4"><Link href="/shop" className="text-sm font-semibold text-brand hover:underline">← Keep browsing</Link></div>
        <div className="border-t border-line px-6 py-4">{listField}</div>
      </section>
      )}

      <form onSubmit={submit} noValidate className="card h-fit space-y-4 p-6" aria-labelledby="req-form">
        <h2 id="req-form" className="font-semibold text-navy">Where should we deliver?</h2>
        <div><label htmlFor="r-name" className="text-sm font-medium text-navy">Name</label><input id="r-name" autoComplete="name" className="field mt-1" value={c.name} onChange={(e) => setC({ ...c, name: e.target.value })} /></div>
        <div><label htmlFor="r-phone" className="text-sm font-medium text-navy">WhatsApp or phone</label><input id="r-phone" type="tel" autoComplete="tel" placeholder="+1 555 123 4567" className="field mt-1" value={c.phone} onChange={(e) => setC({ ...c, phone: e.target.value })} /></div>
        <div><label htmlFor="r-area" className="text-sm font-medium text-navy">Area</label><select id="r-area" className="field mt-1" value={c.area} onChange={(e) => {
          // Another area: never keep the remembered place from the previous one
          const stale = !!fromStay.current.place && c.place === fromStay.current.place && e.target.value !== fromStay.current.area;
          setC({ ...c, area: e.target.value, place: stale ? "" : c.place });
        }}>{AREAS.map((a) => <option key={a}>{a}</option>)}</select>
          {c.area === CHECK_AREA && <p className="mt-1 text-xs text-amber-800">Delivery check: our team confirms whether we can deliver there, the fee and the timing before anything else.</p>}</div>
        <div><label htmlFor="r-place" className="text-sm font-medium text-navy">Hotel and room, villa or address</label><input id="r-place" className="field mt-1" value={c.place} onChange={(e) => setC({ ...c, place: e.target.value })} /><p className="mt-1 text-xs text-slate-500">Add your room or villa number if you wish. We confirm the hand-over point with you according to the property&apos;s rules.</p></div>
        <div><label htmlFor="r-win" className="text-sm font-medium text-navy">Preferred time</label><select id="r-win" className="field mt-1" value={c.window} onChange={(e) => setC({ ...c, window: e.target.value })}>{WINDOWS.map((w) => <option key={w}>{w}</option>)}</select></div>
        {hasRx && (
          <fieldset className="rounded-xl border border-amber-200 bg-amber-50 p-4">
            <legend className="px-1 text-sm font-semibold text-amber-950">Prescription items</legend>
            <p className="text-xs text-amber-950/80">Mexican law requires a prescription for antibiotics and controlled medicines (℞ items).</p>
            {([["have", "I have a valid prescription"], ["need", "I need a doctor consultation"]] as const).map(([v, l]) => (
              <label key={v} className="mt-2 flex items-center gap-2 text-sm text-amber-950"><input type="radio" name="rx" checked={c.rx === v} onChange={() => setC({ ...c, rx: v })} />{l}</label>
            ))}
            {c.rx === "need" && <p className="mt-2 text-xs font-medium text-amber-950">Send this request first. On the next screen you can book the doctor: at your hotel, or by video.</p>}
          </fieldset>
        )}
        <div><label htmlFor="r-ins" className="text-sm font-medium text-navy">Delivery instructions <span className="font-normal text-slate-500">(optional)</span></label><input id="r-ins" className="field mt-1" placeholder="e.g. call on arrival, gate code" value={c.instructions} onChange={(e) => setC({ ...c, instructions: e.target.value })} /><p className="mt-1 text-xs text-slate-500">Please don&apos;t include symptoms or health details here.</p></div>
        {err && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{err}</p>}
        <button type="submit" disabled={busy} aria-busy={busy} className="btn btn-primary w-full !py-3.5">{busy ? "Sending…" : "Submit order request"}</button>
        <p className="text-xs leading-relaxed text-slate-500">No payment now. Your request goes to our pharmacy team with a reference; a pharmacist confirms stock, prescription, total and delivery time before anything is charged.</p>
      </form>
    </div>
  );
}
