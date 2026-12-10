"use client";

import { useEffect, useState } from "react";
import { DOCTOR_SERVICES, isDirectPay, PLACES, PREFERRED_HOURS, MAX_DAYS, ZONES, placeLabel, zoneLabel, type DoctorServiceId } from "@/lib/booking";
import { dlabel, money, newNonce, tlabel } from "@/lib/cabotime";
import { loadDraft, returnNotice, saveDraft } from "@/lib/draft";
import { visitSource } from "@/lib/source";
import { track } from "@/lib/track";
import { readStay } from "@/lib/stay";
import { SITE } from "@/lib/site";
import { DateTimePicker } from "@/components/DateTimePicker";
import { Choice, ERRORS, Rows, Section, StickyActions, WizardHeader, field, ghost, primary } from "@/components/WizardParts";

const KEY = "cmc_doctor_booking";
type Form = { name: string; phone: string; email: string; loc: string; notes: string };
type Draft = { svc: DoctorServiceId; zone: string; place: string; date: string; time: string; f: Form; step: number; nonce: string };
const EMPTY: Form = { name: "", phone: "", email: "", loc: "", notes: "" };
const PAGE: Record<DoctorServiceId, string> = { "home-visit": "/hotel-doctor-cabo", video: "/doctor-consultation", "clinic-visit": "/doctor-consultation" };

/**
 * Doctor booking: 1 service & place · 2 preferred date/time (Los Cabos) · 3 details · 4 review & pay.
 * Hotel/home and clinic visits: pay 100% now (Stripe, /book/paid); the team then confirms the doctor and the exact time,
 * 100% refund if we cannot attend. Video: a request, nothing charged (/book/received).
 */
export function DoctorWizard({ service, from, videoPay, onClose }: { service: DoctorServiceId; from?: string; videoPay: boolean; onClose?: () => void }) {
  const [init] = useState(() => {
    const d = loadDraft<Draft>(KEY);
    const r = returnNotice();
    const same = !!d && d.svc === service;
    return { d: d ? { ...d, svc: service, step: same ? d.step : 1 } : null, r, back: same && !!r.kind };
  });
  const d = init.d;
  const [svc, setSvc] = useState<DoctorServiceId>(d?.svc ?? service);
  const [step, setStep] = useState(init.back ? 4 : Math.min(d?.step ?? 1, 4));
  const [stay] = useState(readStay); // hotel chosen on a hotel page: area, place and address come pre-filled
  const [zone, setZone] = useState(d?.zone || stay?.zone || "");
  const [place, setPlace] = useState(d?.place || (stay?.slug ? "hotel" : ""));
  const [date, setDate] = useState(d?.date ?? "");
  const [time, setTime] = useState(d?.time ?? "");
  const [f, setF] = useState<Form>(() => { const f0 = d?.f ?? EMPTY; return f0.loc || !stay ? f0 : { ...f0, loc: stay.name }; });
  const [nonce] = useState(() => d?.nonce || newNonce());
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const notice = init.back ? ERRORS[init.r.code] ?? ERRORS.invalid : "";

  useEffect(() => { saveDraft<Draft>(KEY, { svc, zone, place, date, time, f, step, nonce }); }, [svc, zone, place, date, time, f, step, nonce]);
  useEffect(() => { const on = () => { setBusy(false); document.querySelectorAll<HTMLFormElement>("form[data-busy]").forEach((x) => delete x.dataset.busy); }; window.addEventListener("pageshow", on); return () => window.removeEventListener("pageshow", on); }, []);
  useEffect(() => { const id = requestAnimationFrame(() => document.getElementById("wiz-h")?.closest("dialog")?.scrollTo({ top: 0 })); return () => cancelAnimationFrame(id); }, [step]); // each step starts at the top

  const s = DOCTOR_SERVICES[svc];
  const home = s.atClient;
  const whereOk = !home || (!!zone && !!place);
  const validate = () => {
    if (!f.name.trim()) return "Please enter your name.";
    if (f.phone.replace(/\D/g, "").length < 7) return "Please enter a valid WhatsApp / phone number.";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email)) return "Please enter a valid email for your confirmation and receipt.";
    if (home && !f.loc.trim()) return `Please tell us the ${place === "hotel" ? "hotel and room number" : "address"}.`;
    return "";
  };
  const go = (n: number) => { setErr(""); setStep(n); };
  const next = () => { if (step === 3) { const e = validate(); if (e) return setErr(e); } go(Math.min(4, step + 1)); };
  const back = () => { if (step <= 1) return onClose?.(); go(step - 1); };

  const wa = `${SITE.whatsapp}?text=${encodeURIComponent(`Hi! I'd like to book: ${s.short}${zone ? ` (${zoneLabel(zone)})` : ""}${date ? ` on ${dlabel(date)}${time ? `, ${tlabel(time)}` : ""} (Cabo time)` : ""}.`)}`;
  const pay = isDirectPay(svc);
  const titles = ["", home ? "Where is the visit?" : "Your consultation", "Preferred date & time", "Your details", pay ? "Review & pay" : "Review & send"];
  const payLine = videoPay
    ? "We send you a secure Stripe link to pay 100% (USD, taxes included)."
    : "We tell you how to pay for the confirmed consultation.";

  return (
    <section aria-labelledby="wiz-h" className="bg-white">
      <WizardHeader eyebrow="CMC Pharmacy Cabo · Doctor" title={titles[step]} step={step} total={4} onClose={onClose} />
      <div className="p-6">
        {notice && <p role="alert" className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">{notice}</p>}

        {step === 1 && (
          <>
            <Section title="Service">
              <div className="grid gap-2.5">
                {(Object.keys(DOCTOR_SERVICES) as DoctorServiceId[]).map((id) => (
                  <Choice key={id} pressed={svc === id} onClick={() => setSvc(id)} title={DOCTOR_SERVICES[id].short}
                    sub={id === "home-visit" ? "An English-speaking doctor comes to you" : id === "video" ? "From anywhere, by video call" : "Cabo Walk-In Clinic, Centro, Cabo San Lucas"}
                    right={money(DOCTOR_SERVICES[id].priceUsd)} />
                ))}
              </div>
            </Section>
            {home && (
              <>
                <Section title="Area">
                  <div className="grid grid-cols-3 gap-2">
                    {ZONES.map((z) => <button key={z.id} type="button" aria-pressed={zone === z.id} onClick={() => setZone(z.id)} className={`rounded-lg border-2 px-2 py-2.5 text-sm font-semibold ${zone === z.id ? "border-brand bg-brand-soft" : "border-line"}`}>{z.label}</button>)}
                  </div>
                  <p className="mt-2 text-xs text-slate-500">East Cape or elsewhere? <a className="font-semibold text-brand underline" href={wa} target="_blank" rel="noopener">Ask on WhatsApp</a>.</p>
                </Section>
                <Section title="Place">
                  <div className="grid grid-cols-3 gap-2">
                    {PLACES.map((p) => <button key={p.id} type="button" aria-pressed={place === p.id} onClick={() => setPlace(p.id)} className={`rounded-lg border-2 px-2 py-2.5 text-sm font-semibold ${place === p.id ? "border-brand bg-brand-soft" : "border-line"}`}>{p.label}</button>)}
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-500">How access works: at a hotel the doctor checks in at the front desk with your name and room. At a villa, home or gated community we confirm gate access and a contact on WhatsApp before the visit.</p>
                </Section>
              </>
            )}
            {svc === "video" && (
              <Section title="Where are you? (optional)">
                <div className="grid grid-cols-3 gap-2">
                  {ZONES.map((z) => <button key={z.id} type="button" aria-pressed={zone === z.id} onClick={() => setZone(zone === z.id ? "" : z.id)} className={`rounded-lg border-2 px-2 py-2.5 text-sm font-semibold ${zone === z.id ? "border-brand bg-brand-soft" : "border-line"}`}>{z.label}</button>)}
                </div>
                <p className="mt-2 text-xs text-slate-500">Helps us if a prescription or medicine delivery follows. Not for emergencies.</p>
              </Section>
            )}
            <StickyActions>
              <button type="button" className={ghost} onClick={back}>{onClose ? "Close" : "← Back"}</button>
              <button type="button" className={`${primary} flex-1`} disabled={!whereOk} onClick={next}>{whereOk ? `Continue · ${money(s.priceUsd)}` : !zone ? "Choose your area" : "Choose the place"}</button>
            </StickyActions>
          </>
        )}

        {step === 2 && (
          <>
            <DateTimePicker date={date} time={time} onDate={setDate} onTime={setTime} hours={PREFERRED_HOURS} maxDays={MAX_DAYS} />
            <p className="mt-4 text-xs text-slate-500">This is your preferred time in Los Cabos time. We confirm the doctor and the exact time with you on WhatsApp{pay ? " after you book; if we cannot attend you, we refund 100%" : ""}.</p>
            <StickyActions>
              <button type="button" className={ghost} onClick={back}>← Back</button>
              <button type="button" className={`${primary} flex-1`} disabled={!date || !time} onClick={next}>{date && time ? "Continue" : date ? "Choose a time" : "Choose a date"}</button>
            </StickyActions>
          </>
        )}

        {step === 3 && (
          <>
            <div className="space-y-3 text-sm font-medium">
              <label className="block">Full name *<input className={field} autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
              <label className="block">WhatsApp / phone *<input className={field} type="tel" autoComplete="tel" placeholder="+1 555 000 0000" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></label>
              <label className="block">Email *<input className={field} type="email" autoComplete="email" placeholder="you@email.com" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
              {home && <label className="block">{place === "hotel" ? "Hotel name and room *" : "Address or villa name *"}<input className={field} autoComplete="street-address" value={f.loc} onChange={(e) => setF({ ...f, loc: e.target.value })} /></label>}
              <label className="block">Anything the doctor should know (optional)<textarea className={field} rows={2} value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} /></label>
            </div>
            {err && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{err}</p>}
            <StickyActions>
              <button type="button" className={ghost} onClick={back}>← Back</button>
              <button type="button" className={`${primary} flex-1`} onClick={next}>Review</button>
            </StickyActions>
          </>
        )}

        {step === 4 && (
          <form method="post" action="/api/book/request" onSubmit={(e) => { if (e.currentTarget.dataset.busy) { e.preventDefault(); return; } e.currentTarget.dataset.busy = "1"; setBusy(true); if (pay) track("begin_checkout", { service: svc, modality: home ? "mobile" : "clinic", zone, value: s.priceUsd }); }}>
            {([["service", svc], ["from", from ?? PAGE[svc]], ["zone", zone], ["place", home ? place : ""], ["date", date], ["time", time], ["name", f.name], ["phone", f.phone], ["email", f.email], ["loc", home ? f.loc : ""], ["notes", f.notes], ["nonce", nonce], ["src", visitSource()]] as const)
              .map(([n, v]) => <input key={n} type="hidden" name={n} value={v} />)}
            <Rows rows={[
              ["Service", s.short],
              ...(home ? [["Where", `${placeLabel(place)} · ${zoneLabel(zone)}`] as [string, string], ["Address", f.loc] as [string, string]] : zone ? [["City", zoneLabel(zone)] as [string, string]] : []),
              ["Preferred", `${dlabel(date)}, ${tlabel(time)} (Los Cabos)`], ["Name", f.name],
            ]} />
            <dl className="mt-4 rounded-xl border border-line p-4 text-sm">
              <div className="flex justify-between text-base"><dt className="font-bold">Total (USD, taxes included)</dt><dd className="font-bold text-brand">{money(s.priceUsd)}</dd></div>
              <p className="mt-1 text-xs text-slate-500">{pay ? "Paid now by card with Stripe. 100% refund if we cannot attend you." : "Nothing is charged now."}</p>
            </dl>
            {pay && (
              <p className="mt-4 rounded-lg bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
                <b>Confirmed after you book:</b> the doctor, your exact time{home ? " and access to your hotel or villa" : ""}. If we cannot attend you, we refund 100%. Prefer to check first? <a href={wa} target="_blank" rel="noopener" className="font-semibold underline">Ask on WhatsApp</a>.
              </p>
            )}
            <h3 className="mt-5 text-sm font-semibold text-navy">What happens next</h3>
            <ol className="mt-1 list-decimal space-y-1 pl-5 text-xs leading-relaxed text-slate-600">
              {pay ? (<>
                <li>You pay 100% now by card with Stripe (USD, taxes included). Stripe emails you the receipt.</li>
                <li>We confirm the doctor and the exact time with you on WhatsApp{home ? ", plus access to your room or property" : ""}.</li>
                <li>Your appointment is confirmed at that moment. If we cannot attend you, we refund 100%.</li>
              </>) : (<>
              <li>Request received: you get a folio on the next screen.</li>
              <li>We confirm the doctor and the exact time with you on WhatsApp{home ? ", plus access to your room or property" : ""}.</li>
              <li>{payLine}</li>
              <li>Your appointment is confirmed as soon as the payment is received.</li>
              </>)}
            </ol>
            <p className="mt-3 text-xs text-slate-500">Not for emergencies — call 911. <a href={wa} target="_blank" rel="noopener" className="font-semibold text-brand underline">Questions? Ask on WhatsApp</a></p>
            <StickyActions>
              <button type="button" className={ghost} onClick={back}>← Edit</button>
              <button type="submit" className={`${primary} flex-1`} disabled={busy} aria-busy={busy}>{busy ? (pay ? "Opening secure payment…" : "Sending…") : pay ? `Pay ${money(s.priceUsd)} and book` : "Send booking request"}</button>
            </StickyActions>
          </form>
        )}
      </div>
    </section>
  );
}

