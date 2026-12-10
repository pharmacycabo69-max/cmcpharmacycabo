"use client";

import { useEffect, useState } from "react";
import { IV, IV_DRIPS, IV_GROUP, getDrip, ivPrice, type IvModality } from "@/lib/ivtherapy";
import { PLACES, ZONES, placeLabel, zoneLabel } from "@/lib/booking";
import { dlabel, money, newNonce, tlabel } from "@/lib/cabotime";
import { GroupQuote, PeoplePicker } from "@/components/IvPeople";
import { loadDraft, returnNotice, saveDraft } from "@/lib/draft";
import { groupWaHref } from "@/lib/ivgroup";
import { IV_DRAFT as KEY, readIvStart } from "@/lib/ivstart";
import { visitEntry, visitSource } from "@/lib/source";
import { readStay } from "@/lib/stay";
import { ES_IV } from "@/lib/lang";
import { track } from "@/lib/track";
import { waHref as waLink } from "@/lib/whatsapp";
import { useT } from "@/lib/use-t";
import { DateTimePicker } from "@/components/DateTimePicker";
import { Choice, ERRORS, Rows, Section, StickyActions, WizardHeader, field, ghost, primary } from "@/components/WizardParts";

const TIPS = [0, 10, 15, 20];

type Form = { name: string; phone: string; email: string; loc: string; notes: string };
type Draft = { k: string; mod: IvModality | ""; zone: string; place: string; date: string; time: string; f: Form; tip: number; custom: boolean; customUsd: string; step: number; nonce: string; people?: number };
const EMPTY: Form = { name: "", phone: "", email: "", loc: "", notes: "" };

/**
 * IV booking: 0 choose drip · 1 where & price (hotel/villa/home in CSL, SJD or the Corridor, or in clinic) ·
 * 2 date & time (Los Cabos) · 3 details · 4 review. At the client's location: pay 100% now (Stripe).
 * In clinic: pay 100% now too (/api/book/request, no tip). Everything chosen survives back/forward.
 */
export function BookingWizard({ drip, onClose }: { drip: string; onClose?: () => void }) {
  const { t, es, lang } = useT();
  const [init] = useState(() => {
    const d = loadDraft<Draft>(KEY);
    const r = returnNotice();
    const same = !!d && (!drip || d.k === drip); // opened without a drip: continue the booking in progress
    const grp = d?.mod === "mobile" && (d.people ?? 1) >= IV_GROUP.min; // groups are not paid online: never past step 1
    return { d: d ? { ...d, k: getDrip(drip) ? drip : d.k, step: same && !grp ? d.step : 1 } : null, r, back: same && !grp && !!r.kind };
  });
  const d = init.d;
  const [start] = useState(readIvStart); // area, place and people chosen at the top of /iv-therapy
  const [k, setK] = useState(d?.k ?? (getDrip(drip) ? drip : ""));
  const [step, setStep] = useState(!getDrip(k) ? 0 : init.back ? 4 : Math.min(d?.step ?? 1, 4));
  const [mod, setMod] = useState<IvModality | "">(d?.mod || (start ? "mobile" : ""));
  const [people, setPeople] = useState(d?.people ?? start?.people ?? 1);
  const [stay] = useState(readStay); // hotel chosen on a hotel page: area, place and address come pre-filled
  const [zone, setZone] = useState(d?.zone || start?.zone || stay?.zone || "");
  const [place, setPlace] = useState(d?.place || start?.place || (stay?.slug ? "hotel" : ""));
  const [date, setDate] = useState(d?.date ?? "");
  const [time, setTime] = useState(d?.time ?? "");
  const [f, setF] = useState<Form>(() => { const f0 = d?.f ?? EMPTY; return f0.loc || !stay ? f0 : { ...f0, loc: stay.name }; });
  const [tip, setTip] = useState(d?.tip ?? 15); // owner 2026-12-06: 15% pre-selected
  const [custom, setCustom] = useState(d?.custom ?? false);
  const [customUsd, setCustomUsd] = useState(d?.customUsd ?? "");
  const [nonce] = useState(() => d?.nonce || newNonce());
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const notice = init.back ? ERRORS[init.r.code] ?? ERRORS.invalid : "";

  useEffect(() => { saveDraft<Draft>(KEY, { k, mod, zone, place, date, time, f, tip, custom, customUsd, step, nonce, people }); },
    [k, mod, zone, place, date, time, f, tip, custom, customUsd, step, nonce, people]);
  // the browser "back" button can show this page from cache with the button still disabled
  useEffect(() => { const on = () => { setBusy(false); document.querySelectorAll<HTMLFormElement>("form[data-busy]").forEach((x) => delete x.dataset.busy); }; window.addEventListener("pageshow", on); return () => window.removeEventListener("pageshow", on); }, []);
  useEffect(() => { const id = requestAnimationFrame(() => document.getElementById("wiz-h")?.closest("dialog")?.scrollTo({ top: 0 })); return () => cancelAnimationFrame(id); }, [step]); // each step starts at the top

  const svc = getDrip(k);
  const n = mod === "mobile" ? people : 1;
  const group = n >= IV_GROUP.min; // not paid online: confirmed on WhatsApp first
  const unit = svc && mod ? ivPrice(svc, mod) : 0;
  const price = unit * n;
  const tipUsd = !price || mod !== "mobile" ? 0 : custom ? Math.min(Math.max(Number(customUsd) || 0, 0), price) : Math.round(price * tip) / 100;
  const whereOk = mod === "clinic" || (mod === "mobile" && !!zone && !!place && !group);

  const validate = () => {
    if (!f.name.trim()) return "Please enter your name.";
    if (f.phone.replace(/\D/g, "").length < 7) return "Please enter a valid WhatsApp / phone number.";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email)) return "Please enter a valid email so we can send your receipt.";
    if (mod === "mobile" && !f.loc.trim()) return `Please tell us the ${place === "hotel" ? "hotel and room number" : "address"}.`;
    return "";
  };
  const go = (s: number) => { setErr(""); setStep(s); };
  const next = () => { if (step === 3) { const e = validate(); if (e) return setErr(e); } go(Math.min(4, step + 1)); };
  const back = () => { if (step <= 1) return onClose?.(); go(step - 1); };

  const waText = es ? (svc
    ? `¡Hola! Quiero reservar sueroterapia: ${svc.name}${n > 1 ? ` para ${n} personas` : ""}${mod ? ` (${mod === "clinic" ? "en clínica" : `${t(placeLabel(place)) || "a domicilio"}${zone ? `, ${t(zoneLabel(zone))}` : ""}`}, ${money(price)} USD)` : ""}${date ? ` el ${dlabel(date, true)}${time ? `, ${tlabel(time, true)}` : ""} (hora de Los Cabos)` : ""}.`
    : "¡Hola! Tengo una pregunta sobre sueroterapia.") : svc
    ? `Hi! I would like to book IV therapy: ${svc.name}${n > 1 ? ` for ${n} people` : ""}${mod ? ` (${mod === "clinic" ? "in clinic" : `at my ${placeLabel(place).toLowerCase() || "location"}${zone ? `, ${zoneLabel(zone)}` : ""}`}, ${money(price)})` : ""}${date ? ` on ${dlabel(date)}${time ? `, ${tlabel(time)}` : ""} (Cabo time)` : ""}.`
    : "Hi! I have a question about IV therapy.";
  const waHref = waLink(waText);
  const titles = ["Choose your drip", "Where & price", "Date & time", "Your details", "Review & pay"];

  return (
    <section aria-labelledby="wiz-h" className="bg-white">
      <WizardHeader eyebrow={t("CMC Pharmacy Cabo · IV therapy")} title={t(titles[step])} step={Math.max(step, 1)} total={4} onClose={onClose} />
      <div className="p-6">
        {notice && <p role="alert" className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">{t(notice)}</p>}

        {step === 0 && (
          <>
            <div className="grid gap-2.5">
              {IV_DRIPS.map((o) => <Choice key={o.id} pressed={k === o.id} onClick={() => setK(o.id)} title={o.name} sub={t(o.category)} right={mod ? money(ivPrice(o, mod)) : money(o.priceUsd)} />)}
            </div>
            <StickyActions><button type="button" className={`${primary} flex-1`} disabled={!k} onClick={() => go(1)}>{t(k ? "Continue" : "Choose a drip")}</button></StickyActions>
          </>
        )}

        {step === 1 && svc && (
          <>
            <div className="mb-5 flex items-center justify-between gap-3 rounded-xl bg-surface p-3.5">
              <span><span className="block text-xs text-slate-500">{t("Your drip")}</span><b>{svc.name}</b></span>
              <button type="button" onClick={() => go(0)} className="text-sm font-semibold text-brand underline">{t("Change drip")}</button>
            </div>
            <Section title={t("Where")}>
              <div className="grid gap-2.5">
                <Choice pressed={mod === "mobile"} onClick={() => setMod("mobile")} title={t("At your hotel, villa or home")} sub={t("A licensed nurse comes to you")} right={money(ivPrice(svc, "mobile"))} />
                <Choice pressed={mod === "clinic"} onClick={() => setMod("clinic")} title={t("In clinic · Cabo San Lucas")} sub={t("We confirm the address with your time")} right={money(ivPrice(svc, "clinic"))} />
              </div>
            </Section>
            {mod === "mobile" && (
              <>
                <Section title={t("Area")}>
                  <div className="grid grid-cols-3 gap-2">
                    {ZONES.map((z) => <button key={z.id} type="button" aria-pressed={zone === z.id} onClick={() => setZone(z.id)} className={`rounded-lg border-2 px-2 py-2.5 text-sm font-semibold ${zone === z.id ? "border-brand bg-brand-soft" : "border-line"}`}>{t(z.label)}</button>)}
                  </div>
                  <p className="mt-2 text-xs text-slate-500">{t("East Cape or elsewhere?")} <a className="font-semibold text-brand underline" href={waHref} target="_blank" rel="noopener">{t("Ask on WhatsApp")}</a>.</p>
                </Section>
                <Section title={t("Place")}>
                  <div className="grid grid-cols-3 gap-2">
                    {PLACES.map((p) => <button key={p.id} type="button" aria-pressed={place === p.id} onClick={() => setPlace(p.id)} className={`rounded-lg border-2 px-2 py-2.5 text-sm font-semibold ${place === p.id ? "border-brand bg-brand-soft" : "border-line"}`}>{t(p.label)}</button>)}
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-500">{t("Hotels: the nurse checks in at the front desk with your name and room. Villas and gated communities: we confirm gate access with you on WhatsApp before the visit.")}</p>
                </Section>
                <Section title={t("People")}>
                  <PeoplePicker people={people} onChange={setPeople} />
                  {people === 2 && <p className="mt-2 text-xs text-slate-500">{t("Same drip for both. For different drips, make one booking per person.")}</p>}
                  {group && <div className="mt-3"><GroupQuote people={people} quoted={svc.priceUsd !== Math.min(...IV_DRIPS.map((x) => x.priceUsd))} /></div>}
                </Section>
              </>
            )}
            <StickyActions>
              <button type="button" className={ghost} onClick={back}>{t(onClose ? "Close" : "← Back")}</button>
              {group
                ? <a href={groupWaHref(people, place, zone, es)} target="_blank" rel="noopener" className={`${primary} flex-1 text-center`}>{t("Request on WhatsApp")}</a>
                : <button type="button" className={`${primary} flex-1`} disabled={!whereOk} onClick={next}>{whereOk ? t("Continue · {p}", { p: money(price) }) : t(!mod ? "Choose where" : !zone ? "Choose your area" : "Choose the place")}</button>}
            </StickyActions>
          </>
        )}

        {step === 2 && (
          <>
            <DateTimePicker date={date} time={time} onDate={setDate} onTime={setTime} hours={IV.hours} maxDays={IV.maxDays} />
            <p className="mt-4 text-xs text-slate-500">{t("Times are preferences in Los Cabos time. Our team confirms the exact time with you.")}</p>
            <StickyActions>
              <button type="button" className={ghost} onClick={back}>{t("← Back")}</button>
              <button type="button" className={`${primary} flex-1`} disabled={!date || !time} onClick={next}>{t(date && time ? "Continue" : date ? "Choose a time" : "Choose a date")}</button>
            </StickyActions>
          </>
        )}

        {step === 3 && (
          <>
            <div className="space-y-3 text-sm font-medium">
              <label className="block">{t("Full name *")}<input className={field} autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
              <label className="block">{t("WhatsApp / phone *")}<input className={field} type="tel" autoComplete="tel" placeholder="+1 555 000 0000" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></label>
              <label className="block">{t("Email *")}<input className={field} type="email" autoComplete="email" placeholder={t("you@email.com")} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
              {mod === "mobile" && <label className="block">{t(place === "hotel" ? "Hotel name and room *" : "Address or villa name *")}<input className={field} autoComplete="street-address" value={f.loc} onChange={(e) => setF({ ...f, loc: e.target.value })} /></label>}
              <label className="block">{t("Notes for the medical team (optional)")}<textarea className={field} rows={2} placeholder={t("Allergies, current medication")} value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} /></label>
            </div>
            {err && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{t(err)}</p>}
            <StickyActions>
              <button type="button" className={ghost} onClick={back}>{t("← Back")}</button>
              <button type="button" className={`${primary} flex-1`} onClick={next}>{t("Review")}</button>
            </StickyActions>
          </>
        )}

        {step === 4 && svc && mod && (
          <form method="post" action={mod === "mobile" ? "/api/iv-therapy/checkout" : "/api/book/request"} onSubmit={(e) => {
            if (e.currentTarget.dataset.busy) { e.preventDefault(); return; } e.currentTarget.dataset.busy = "1"; // one tap = one booking
            setBusy(true);
            track("begin_checkout", { service: mod === "mobile" ? "iv" : "iv-clinic", modality: mod, zone, value: price });
          }}>
            {(mod === "mobile"
              ? [["drip", k], ["mod", mod], ["zone", zone], ["place", place], ["date", date], ["time", time], ["name", f.name], ["phone", f.phone], ["email", f.email], ["loc", f.loc], ["notes", f.notes], ["tip", custom ? "" : String(tip)], ["tip_usd", custom ? customUsd : ""], ["people", String(people)], ["nonce", nonce], ["src", visitSource()], ["entry", visitEntry()], ["lang", lang]]
              : [["service", "iv-clinic"], ["from", es ? ES_IV : "/iv-therapy"], ["drip", k], ["date", date], ["time", time], ["name", f.name], ["phone", f.phone], ["email", f.email], ["notes", f.notes], ["nonce", nonce], ["src", visitSource()], ["entry", visitEntry()], ["lang", lang]]
            ).map(([n, v]) => <input key={n} type="hidden" name={n} value={v} />)}
            <Rows rows={[
              [t("Service"), n > 1 ? `${svc.name} × ${t("{n} people", { n })}` : svc.name],
              [t("Where"), mod === "clinic" ? t("In clinic · Cabo San Lucas") : `${t(placeLabel(place))} · ${t(zoneLabel(zone))}`],
              [t("Date"), dlabel(date, es)], [t("Time"), `${tlabel(time, es)} (Los Cabos)`], [t("Name"), f.name],
              ...(mod === "mobile" ? [[t("Location"), f.loc] as [string, string]] : []),
            ]} />
            <p className="mt-4 rounded-lg bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
              <b>{t("Confirmed after you book:")}</b> {t(mod === "mobile" ? "the nurse, your exact time and access to your hotel or villa. If we cannot attend you, we refund 100%. Prefer to check first?" : "your exact time and the clinic address. If we cannot attend you, we refund 100%. Prefer to check first?")} <a href={waHref} target="_blank" rel="noopener" className="font-semibold underline">{t("Ask on WhatsApp")}</a>.
            </p>
            {mod === "mobile" && (
              <fieldset className="mt-4">
                <legend className="text-xs font-semibold uppercase tracking-wide text-slate-500">{t("Tip for the care team (optional)")}</legend>
                <div className="mt-2 grid grid-cols-5 gap-2">
                  {TIPS.map((p) => (
                    <button key={p} type="button" data-tip={p} aria-pressed={!custom && tip === p} onClick={() => { setCustom(false); setTip(p); }}
                      className={`rounded-lg border-2 py-2 text-sm font-semibold ${!custom && tip === p ? "border-brand bg-brand-soft" : "border-line"}`}>{p === 0 ? t("No tip") : `${p}%`}</button>
                  ))}
                  <button type="button" aria-pressed={custom} onClick={() => setCustom(true)} className={`rounded-lg border-2 py-2 text-sm font-semibold ${custom ? "border-brand bg-brand-soft" : "border-line"}`}>{t("Other")}</button>
                </div>
                {custom && <label className="mt-2 block text-sm font-medium">{t("Tip in USD")}<input className={field} inputMode="decimal" value={customUsd} onChange={(e) => setCustomUsd(e.target.value.replace(/[^\d.]/g, ""))} /></label>}
              </fieldset>
            )}
            <dl className="mt-4 rounded-xl border border-line p-4 text-sm">
              <div className="flex justify-between py-0.5"><dt>{t("Service")}{n > 1 ? ` (${n} × ${money(unit)})` : ""}</dt><dd className="font-semibold">{money(price)}</dd></div>
              {mod === "mobile" && <div className="flex justify-between py-0.5"><dt>{t("Tip")}</dt><dd className="font-semibold">{money(tipUsd)}</dd></div>}
              <div className="flex justify-between border-t border-line pt-2 text-base"><dt className="font-bold">{t("Total today")}</dt><dd className="font-bold text-brand">{money(price + tipUsd)} USD</dd></div>
            </dl>
            <h3 className="mt-5 text-sm font-semibold text-navy">{t("What happens next")}</h3>
            <ol className="mt-1 list-decimal space-y-1 pl-5 text-xs leading-relaxed text-slate-600">
              {mod === "mobile" ? (<>
                <li>{t("You pay 100% now by card with Stripe (USD, taxes included). Stripe emails you the receipt.")}</li>
                <li>{t("Our medical team reviews your booking and confirms the nurse and exact time on WhatsApp.")}</li>
                <li>{t("Your appointment is confirmed. If we cannot attend you, we refund 100%.")}</li>
              </>) : (<>
                <li>{t("You pay 100% now by card with Stripe (USD, taxes included). Stripe emails you the receipt.")}</li>
                <li>{t("We confirm the exact time and the clinic address with you on WhatsApp.")}</li>
                <li>{t("Your appointment is confirmed at that moment. If we cannot attend you, we refund 100%.")}</li>
              </>)}
            </ol>
            <p className="mt-3 text-xs text-slate-500">{t("Not for emergencies — call 911.")} <a href={waHref} target="_blank" rel="noopener" className="font-semibold text-brand underline">{t("Questions? Ask on WhatsApp")}</a></p>
            <StickyActions>
              <button type="button" className={ghost} onClick={back}>{t("← Edit")}</button>
              <button type="submit" className={`${primary} flex-1`} disabled={busy} aria-busy={busy}>
                {busy ? t("Opening secure payment…") : t("Pay {p} and book", { p: money(price + tipUsd) })}
              </button>
            </StickyActions>
          </form>
        )}
      </div>
    </section>
  );
}
