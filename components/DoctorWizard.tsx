"use client";

import { useEffect, useState } from "react";
import { DOCTOR_SERVICES, isDirectPay, PLACES, PREFERRED_HOURS, MAX_DAYS, ZONES, placeLabel, zoneLabel, type DoctorServiceId } from "@/lib/booking";
import { dlabel, money, newNonce, tlabel } from "@/lib/cabotime";
import { loadDraft, returnNotice, saveDraft } from "@/lib/draft";
import { visitEntry, visitSource } from "@/lib/source";
import { track } from "@/lib/track";
import { bookableStay } from "@/lib/stay";
import { VISIT_POLICY } from "@/lib/policy";
import { waHref } from "@/lib/whatsapp";
import { useT } from "@/lib/use-t";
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
  const { t, es, lang } = useT();
  const [init] = useState(() => {
    const d = loadDraft<Draft>(KEY);
    const r = returnNotice();
    const same = !!d && d.svc === service;
    return { d: d ? { ...d, svc: service, step: same ? d.step : 1 } : null, r, back: same && !!r.kind };
  });
  const d = init.d;
  const [svc, setSvc] = useState<DoctorServiceId>(d?.svc ?? service);
  const [step, setStep] = useState(init.back ? 4 : d?.step === 3 ? 2 : Math.min(d?.step ?? 1, 4));
  const [stay] = useState(bookableStay); // hotel chosen in the finder or on a hotel page (never a pending delivery check)
  const [zone, setZone] = useState(d?.zone || stay?.zone || "");
  const [place, setPlace] = useState(d?.place || stay?.place || (stay?.slug ? "hotel" : ""));
  const [date, setDate] = useState(d?.date ?? "");
  const [time, setTime] = useState(d?.time ?? "");
  const [f, setF] = useState<Form>(() => { const f0 = d?.f ?? EMPTY; return f0.loc || !stay ? f0 : { ...f0, loc: stay.name }; });
  // Another area or place: the remembered hotel no longer applies, so it is never sent by mistake
  const pickZone = (z: string) => { if (z !== zone && stay && f.loc === stay.name) setF((p) => ({ ...p, loc: "" })); setZone(z); };
  const pickPlace = (p: string) => { if (p !== place && stay && f.loc === stay.name) setF((x) => ({ ...x, loc: "" })); setPlace(p); };
  const [nonce] = useState(() => d?.nonce || newNonce());
  const [ret, setRet] = useState(false); // editing from the review: the next "Continue" goes straight back to it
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
    if (home && !f.loc.trim()) return place === "hotel" ? "Please tell us the hotel name." : "Please tell us the address.";
    return "";
  };
  const go = (n: number) => { setErr(""); setStep(n); };
  // Three steps: 1 where · 2 when & details · 4 review (3 is no longer used; old drafts on 3 open on 2)
  const next = () => { if (step === 2) { const e = validate(); if (e) return setErr(e); }
    const to = step === 2 ? 4 : ret ? (validate() || !date || !time ? 2 : 4) : Math.min(4, step + 1);
    if (to === 4) setRet(false);
    go(to);
  };
  const edit = (n: number) => () => { setRet(true); go(n); };
  const back = () => { if (step <= 1) return onClose?.(); go(step === 4 ? 2 : step - 1); };

  const where = zone ? ` (${t(zoneLabel(zone))})` : "";
  const wa = waHref(es
    ? `¡Hola! Quiero reservar: ${t(s.short)}${where}${date ? ` el ${dlabel(date, true)}${time ? `, ${tlabel(time, true)}` : ""} (hora de Los Cabos)` : ""}.`
    : `Hi! I'd like to book: ${s.short}${where}${date ? ` on ${dlabel(date)}${time ? `, ${tlabel(time)}` : ""} (Cabo time)` : ""}.`);
  const pay = isDirectPay(svc, videoPay);
  const titles = ["", home ? "Where is the visit?" : "Your consultation", "When & your details", "Your details", pay ? "Review & pay" : "Review & send"];
  const payLine = videoPay
    ? "We send you a secure Stripe link to pay 100% (USD, taxes included)."
    : "We tell you how to pay for the confirmed consultation.";

  return (
    <section aria-labelledby="wiz-h" className="bg-white">
      <WizardHeader eyebrow={t("CMC Pharmacy Cabo · Doctor")} title={t(titles[step])} step={step === 4 ? 3 : step} total={3} onClose={onClose} />
      <div className="p-6">
        {notice && <p role="alert" className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">{t(notice)}</p>}

        {step === 1 && (
          <>
            <Section title={t("Service")}>
              <div className="grid gap-2.5">
                {(Object.keys(DOCTOR_SERVICES) as DoctorServiceId[]).map((id) => (
                  <Choice key={id} pressed={svc === id} onClick={() => setSvc(id)} title={t(DOCTOR_SERVICES[id].short)}
                    sub={t(id === "home-visit" ? "An English-speaking doctor comes to you" : id === "video" ? "From anywhere, by video call" : "Cabo Walk-In Clinic, Centro, Cabo San Lucas")}
                    right={money(DOCTOR_SERVICES[id].priceUsd)} />
                ))}
              </div>
            </Section>
            {home && (
              <>
                <Section title={t("Area")}>
                  <div className="grid grid-cols-3 gap-2">
                    {ZONES.map((z) => <button key={z.id} type="button" aria-pressed={zone === z.id} onClick={() => pickZone(z.id)} className={`rounded-lg border-2 px-2 py-2.5 text-sm font-semibold ${zone === z.id ? "border-brand bg-brand-soft" : "border-line"}`}>{t(z.label)}</button>)}
                  </div>
                  <p className="mt-2 text-xs text-slate-500">{t("East Cape or elsewhere?")} <a className="font-semibold text-brand underline" href={wa} target="_blank" rel="noopener">{t("Ask on WhatsApp")}</a>.</p>
                </Section>
                <Section title={t("Place")}>
                  <div className="grid grid-cols-3 gap-2">
                    {PLACES.map((p) => <button key={p.id} type="button" aria-pressed={place === p.id} onClick={() => pickPlace(p.id)} className={`rounded-lg border-2 px-2 py-2.5 text-sm font-semibold ${place === p.id ? "border-brand bg-brand-soft" : "border-line"}`}>{t(p.label)}</button>)}
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-500">{t("How access works: at a hotel the doctor checks in at the front desk with your name and room. At a villa, home or gated community we confirm gate access and a contact on WhatsApp before the visit.")}</p>
                </Section>
              </>
            )}
            {svc === "video" && (
              <Section title={t("Where are you? (optional)")}>
                <div className="grid grid-cols-3 gap-2">
                  {ZONES.map((z) => <button key={z.id} type="button" aria-pressed={zone === z.id} onClick={() => pickZone(zone === z.id ? "" : z.id)} className={`rounded-lg border-2 px-2 py-2.5 text-sm font-semibold ${zone === z.id ? "border-brand bg-brand-soft" : "border-line"}`}>{t(z.label)}</button>)}
                </div>
                <p className="mt-2 text-xs text-slate-500">{t("Helps us if a prescription or medicine delivery follows. Not for emergencies.")}</p>
              </Section>
            )}
            <StickyActions>
              <button type="button" className={ghost} onClick={back}>{t(onClose ? "Close" : "← Back")}</button>
              <button type="button" className={`${primary} flex-1`} disabled={!whereOk} onClick={next}>{whereOk ? t("Continue · {p}", { p: money(s.priceUsd) }) : t(!zone ? "Choose your area" : "Choose the place")}</button>
            </StickyActions>
          </>
        )}

        {step === 2 && (
          <>
            <DateTimePicker date={date} time={time} onDate={setDate} onTime={setTime} hours={PREFERRED_HOURS} maxDays={MAX_DAYS} />
            <p className="mt-4 text-xs text-slate-500">{t(pay ? "This is your preferred time in Los Cabos time. We confirm the doctor and the exact time with you on WhatsApp after you book; if we cannot attend you, we refund 100%." : "This is your preferred time in Los Cabos time. We confirm the doctor and the exact time with you on WhatsApp.")}</p>
            <h3 className="mb-2 mt-6 text-sm font-semibold text-navy">{t("Your details")}</h3>
            <div className="space-y-3 text-sm font-medium">
              <label className="block">{t("Full name *")}<input className={field} autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
              <label className="block">{t("WhatsApp / phone *")}<input className={field} type="tel" autoComplete="tel" placeholder="+1 555 000 0000" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></label>
              <label className="block">{t("Email *")}<input className={field} type="email" autoComplete="email" placeholder={t("you@email.com")} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
              {home && <label className="block">{t(place === "hotel" ? "Hotel name (room number optional) *" : "Address or villa name *")}<input className={field} autoComplete="street-address" value={f.loc} onChange={(e) => setF({ ...f, loc: e.target.value })} /></label>}
              <label className="block">{t("Notes for the visit (optional)")}<textarea className={field} rows={2} placeholder={t("e.g. I’ll meet you in the lobby")} value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} /><span className="mt-1 block text-xs font-normal text-slate-500">{t("Please don’t write health details here: the doctor asks you directly during the visit.")}</span></label>
            </div>
            {err && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{t(err)}</p>}
            <StickyActions>
              <button type="button" className={ghost} onClick={back}>{t("← Back")}</button>
              <button type="button" className={`${primary} flex-1`} disabled={!date || !time} onClick={next}>{t(date && time ? "Review" : date ? "Choose a time" : "Choose a date")}</button>
            </StickyActions>
          </>
        )}

        {step === 4 && (
          <form method="post" action="/api/book/request" onSubmit={(e) => { if (e.currentTarget.dataset.busy) { e.preventDefault(); return; } e.currentTarget.dataset.busy = "1"; setBusy(true); if (pay) track("begin_checkout", { service: svc, modality: home ? "mobile" : svc === "video" ? "" : "clinic", zone, value: s.priceUsd }); }}>
            {([["service", svc], ["from", from ?? PAGE[svc]], ["zone", zone], ["place", home ? place : ""], ["date", date], ["time", time], ["name", f.name], ["phone", f.phone], ["email", f.email], ["loc", home ? f.loc : ""], ["notes", f.notes], ["nonce", nonce], ["src", visitSource()], ["entry", visitEntry()], ["lang", lang]] as const)
              .map(([n, v]) => <input key={n} type="hidden" name={n} value={v} />)}
            <Rows rows={[
              [t("Service"), t(s.short), edit(1)],
              ...(home ? [[t("Where"), `${t(placeLabel(place))} · ${t(zoneLabel(zone))}`, edit(1)] as [string, string, () => void], [t("Address"), f.loc, edit(2)] as [string, string, () => void]] : zone ? [[t("City"), t(zoneLabel(zone)), edit(1)] as [string, string, () => void]] : []),
              [t("Requested time"), `${dlabel(date, es)}, ${tlabel(time, es)} (Los Cabos)`, edit(2)], [t("Name"), f.name, edit(2)],
            ]} />
            <dl className="mt-4 rounded-xl border border-line p-4 text-sm">
              <div className="flex justify-between text-base"><dt className="font-bold">{t(pay ? "You pay today" : "Total (USD, taxes included)")}</dt><dd className="font-bold text-brand">{money(s.priceUsd)} USD</dd></div>
              <p className="mt-1 text-xs text-slate-500">{t(pay ? "Taxes included, by card with Stripe. 100% refund if we cannot attend you." : "Nothing is charged now.")}</p>
            </dl>
            {pay && (
              <p className="mt-4 rounded-lg bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
                <b>{t("Confirmed after you book:")}</b> {t(home ? "the doctor, your exact time and access to your hotel or villa. If we cannot attend you, we refund 100%. Prefer to check first?" : "the doctor and your exact time. If we cannot attend you, we refund 100%. Prefer to check first?")} <a href={wa} target="_blank" rel="noopener" className="font-semibold underline">{t("Ask on WhatsApp")}</a>.
              </p>
            )}
            {home && <p className="mt-3 rounded-lg bg-surface p-3 text-xs leading-relaxed text-slate-700">{t(VISIT_POLICY)}</p>}
            <h3 className="mt-5 text-sm font-semibold text-navy">{t("What happens next")}</h3>
            <ol className="mt-1 list-decimal space-y-1 pl-5 text-xs leading-relaxed text-slate-600">
              {pay ? (<>
                <li>{t("You pay 100% now by card with Stripe (USD, taxes included). Stripe emails you the receipt.")}</li>
                <li>{t(home ? "We confirm the doctor and the exact time with you on WhatsApp, plus access to your room or property." : "We confirm the doctor and the exact time with you on WhatsApp.")}</li>
                <li>{t("Your appointment is confirmed at that moment. If we cannot attend you, we refund 100%.")}</li>
              </>) : (<>
              <li>{t("Request received: you get a folio on the next screen.")}</li>
              <li>{t(home ? "We confirm the doctor and the exact time with you on WhatsApp, plus access to your room or property." : "We confirm the doctor and the exact time with you on WhatsApp.")}</li>
              <li>{t(payLine)}</li>
              <li>{t("Your appointment is confirmed as soon as the payment is received.")}</li>
              </>)}
            </ol>
            <p className="mt-3 text-xs text-slate-500">{t("Not for emergencies — call 911.")} <a href={wa} target="_blank" rel="noopener" className="font-semibold text-brand underline">{t("Questions? Ask on WhatsApp")}</a></p>
            <StickyActions>
              <button type="button" className={ghost} onClick={back}>{t("← Edit")}</button>
              <button type="submit" className={`${primary} flex-1`} disabled={busy} aria-busy={busy}>{busy ? t(pay ? "Opening secure payment…" : "Sending…") : pay ? t("Pay {p} and book", { p: money(s.priceUsd) }) : t("Send booking request")}</button>
            </StickyActions>
          </form>
        )}
      </div>
    </section>
  );
}

