"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { trackOnce } from "@/lib/track";
import { BookingWizard } from "@/components/BookingWizard";
import { DoctorWizard } from "@/components/DoctorWizard";
import { HashDialog } from "@/components/HashDialog";
import { StickyActions, WizardHeader } from "@/components/WizardParts";
import { IV_DRIPS, IV_GROUP } from "@/lib/ivtherapy";
import { PHARMACY_PROMO } from "@/lib/promo";
import { usePromo } from "@/lib/use-promo";
import { readStay, saveStay, useStay } from "@/lib/stay";
import { ZONES } from "@/lib/booking";
import { SITE } from "@/lib/site";
import { MEDICAL_PRICES } from "@/lib/team";
import { useT } from "@/lib/use-t";

type Pick = "" | "pharmacy" | "doctor" | "iv";
const AREAS = ["Cabo San Lucas", "San José del Cabo", "Tourist Corridor"];
const FROM_IV = Math.min(...IV_DRIPS.map((d) => d.priceUsd));

/**
 * One booking engine for every service, opened by "Request" (deep link #book):
 * - pharmacy: the client writes what they need and sends it to our WhatsApp in one tap (nothing is charged; a
 *   pharmacist confirms availability, prescription and total), or opens the full request form;
 * - doctor (hotel, video, clinic) and IV therapy: the same paid booking wizards as on their pages (Stripe);
 * - group IV, labs, insurance: their request pages.
 * What the client types goes only into the WhatsApp message they send themselves: never stored, never measured.
 */
export function BookAnything({ label, className, start = "", videoPay }: { label: ReactNode; className: string; start?: Pick; videoPay: boolean }) {
  const { es } = useT();
  return (
    <HashDialog hashId="book" label={label} className={className} ariaLabel={es ? "Solicitar o reservar un servicio" : "Request or book a service"}>
      {(close) => <Engine close={close} start={start} videoPay={videoPay} />}
    </HashDialog>
  );
}

function Engine({ close, start, videoPay }: { close: () => void; start: Pick; videoPay: boolean }) {
  const { es } = useT();
  const [pick, setPickRaw] = useState<Pick>(start);
  const stay = useStay();
  const promo = usePromo();
  // Same funnel event as the service pages (no content, only the service): the engine itself is not a booking
  const setPick = (p: Pick) => { setPickRaw(p); if (p === "doctor") trackOnce("begin-home-visit", "begin_booking", { service: "home-visit" }); if (p === "iv") trackOnce("begin-iv", "begin_booking", { service: "iv" }); };
  const back = (
    <button type="button" onClick={() => setPick("")} className="flex min-h-11 w-full items-center gap-1 border-b border-line bg-surface px-6 text-sm font-semibold text-brand">← {es ? "Todos los servicios" : "All services"}</button>
  );
  if (pick === "doctor") return <>{back}<DoctorWizard service="home-visit" videoPay={videoPay} onClose={close} /></>;
  if (pick === "iv") return <>{back}<BookingWizard drip="" onClose={close} /></>;
  if (pick === "pharmacy") return <>{back}<Pharmacy close={close} /></>;

  const OPTIONS: { k: Pick | "link"; href?: string; t: string; s: string; price: string }[] = [
    { k: "pharmacy", t: es ? "Medicamentos a tu hotel" : "Pharmacy delivery", s: es ? "Escribe lo que necesitas y envíalo. Pagas hasta que confirmamos." : "Write what you need and send it. Pay only after we confirm.", price: es ? `Envío gratis desde $${SITE.freeDeliveryFrom}` : `Free from $${SITE.freeDeliveryFrom}` },
    { k: "doctor", t: es ? "Médico: hotel, video o clínica" : "Doctor: hotel, video or clinic", s: es ? "Reserva y paga en línea. Confirmamos médico y hora." : "Book and pay online. We confirm the doctor and time.", price: `$${MEDICAL_PRICES.video} · $${MEDICAL_PRICES.clinic} · $${MEDICAL_PRICES.hotel}` },
    { k: "iv", t: es ? "Sueroterapia a domicilio" : "Mobile IV therapy", s: es ? "Elige tu suero, lugar y hora. Requiere valoración médica." : "Choose your drip, place and time. Medical assessment required.", price: es ? `Desde $${FROM_IV}` : `From $${FROM_IV}` },
    { k: "link", href: "/group-iv-therapy-villa-cabo", t: es ? `Sueros para grupos (${IV_GROUP.min}+)` : `Group IV (${IV_GROUP.min}+ people)`, s: es ? "Cotización sin cargo para villas y eventos." : "Free quote for villas and events.", price: `$${IV_GROUP.perPerson} p/p` },
    { k: "link", href: "/lab-tests-imaging", t: es ? "Laboratorio e imagen" : "Lab tests & imaging", s: es ? "Análisis, rayos X y ultrasonido." : "Blood work, X-ray and ultrasound.", price: es ? "Cotización" : "Quote" },
    { k: "link", href: "/international-insurance", t: es ? "Seguro de viaje" : "Travel insurance", s: es ? "Pólizas de EE. UU. y Canadá, sujetas a verificación." : "US & Canadian policies, subject to verification.", price: es ? "Verificación" : "Check" },
  ];
  const zoneOf = (z: string) => { const x = ZONES.find((y) => y.id === z); return x ? (es ? x.es : x.label) : ""; };
  return (
    <>
      <WizardHeader eyebrow={es ? "CMC Pharmacy Cabo · Solicitudes y reservas" : "CMC Pharmacy Cabo · Requests & bookings"} title={es ? "¿Qué necesitas?" : "What do you need?"} step={0} total={1} onClose={close} />
      <div className="p-6">
        {stay && (
          <p className="mb-3 flex flex-wrap items-center gap-x-2 rounded-xl border border-teal-200 bg-brand-soft px-4 py-2.5 text-sm text-slate-700">
            <span>{es ? "Tu estancia:" : "Your stay:"} <strong className="text-navy">{stay.name}</strong>{stay.zone ? ` · ${zoneOf(stay.zone)}` : ""}</span>
            <button type="button" onClick={() => saveStay(null)} className="min-h-9 font-semibold text-slate-500 underline hover:text-red-700">{es ? "Cambiar" : "Change"}</button>
          </p>
        )}
        {promo && <p className="mb-3 rounded-xl bg-navy px-4 py-2.5 text-sm font-semibold text-white">{es ? `${PHARMACY_PROMO.pct}% de descuento en farmacia este mes` : `${PHARMACY_PROMO.pct}% off pharmacy orders this month`}</p>}
        <ul className="grid gap-2">
          {OPTIONS.map((o) => {
            const body = (
              <>
                <span className="flex-1"><span className="block font-bold text-navy">{o.t}</span><span className="mt-0.5 block text-[13px] font-normal leading-snug text-slate-600">{o.s}</span></span>
                <span className="shrink-0 text-right text-[12.5px] font-bold text-brand">{o.price}<span aria-hidden className="ml-1">›</span></span>
              </>
            );
            const cls = "flex min-h-16 w-full items-center gap-3 rounded-xl border-2 border-line bg-white px-4 py-3 text-left transition hover:border-brand";
            return (
              <li key={o.t}>
                {o.k === "link" ? <Link href={o.href!} onClick={close} className={cls}>{body}</Link> : <button type="button" onClick={() => setPick(o.k as Pick)} className={cls}>{body}</button>}
              </li>
            );
          })}
        </ul>
        <p className="mt-4 text-xs leading-relaxed text-slate-500">{es ? "No es un servicio de urgencias: en una emergencia llama al 911." : "Not an emergency service: in an emergency, call 911."} {es ? "Entregas y visitas todos los días, 8 am – 11:30 pm." : "Deliveries and visits every day, 8 am – 11:30 pm."}</p>
      </div>
    </>
  );
}

/** Pharmacy: the list goes to our WhatsApp in a message the client sends; no charge, a pharmacist confirms first. */
function Pharmacy({ close }: { close: () => void }) {
  const { es } = useT();
  const [list, setList] = useState("");
  // Stay chosen in the hotel finder: area and place come pre-filled (only in this browser)
  const [stay] = useState(readStay);
  const promo = usePromo();
  const [area, setArea] = useState(() => AREAS[Math.max(0, ZONES.findIndex((z) => z.id === stay?.zone))]);
  const [place, setPlace] = useState(stay?.name.slice(0, 80) ?? "");
  const ok = list.trim().length >= 2;
  const text = [
    es ? "Hola, quiero pedir a domicilio:" : "Hi! Pharmacy delivery request:",
    ...list.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => `• ${l}`),
    "",
    `${es ? "Entrega" : "Delivery"}: ${place.trim() ? `${place.trim()}, ` : ""}${area}`,
    ...(promo ? [es ? `Promo: ${PHARMACY_PROMO.pct}% en farmacia este mes` : `Promo: ${PHARMACY_PROMO.pct}% off pharmacy this month`] : []),
    es ? "¿Me confirman disponibilidad, total y hora de entrega?" : "Please confirm availability, total and delivery time.",
  ].join("\n");
  const wa = `${SITE.whatsapp}?text=${encodeURIComponent(text)}`;
  const field = "mt-1.5 w-full rounded-lg border border-line px-3 py-2.5 text-base focus:border-brand focus:outline-none";
  return (
    <>
      <WizardHeader eyebrow={es ? "CMC Pharmacy Cabo · Farmacia" : "CMC Pharmacy Cabo · Pharmacy"} title={es ? "¿Qué necesitas?" : "What do you need?"} step={1} total={2} onClose={close} />
      <div className="p-6">
        <label htmlFor="ba-list" className="text-sm font-semibold text-navy">{es ? "Medicamentos o productos (uno por línea)" : "Medicines or products (one per line)"}</label>
        <textarea id="ba-list" value={list} onChange={(e) => setList(e.target.value.slice(0, 600))} rows={4} className={field}
          placeholder={es ? "Ej.: Protector solar 50+\nElectrolitos x 4" : "e.g. Sunscreen SPF 50\nElectrolytes x 4"} />
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="text-sm font-semibold text-navy">{es ? "Zona" : "Area"}
            <select value={area} onChange={(e) => setArea(e.target.value)} className={field}>{AREAS.map((a) => <option key={a}>{a}</option>)}</select>
          </label>
          <label className="text-sm font-semibold text-navy">{es ? "Hotel o lugar (opcional)" : "Hotel or place (optional)"}
            <input value={place} onChange={(e) => setPlace(e.target.value.slice(0, 80))} className={field} autoComplete="off" />
          </label>
        </div>
        <p className="mt-4 rounded-lg bg-brand-soft px-3 py-2.5 text-[13px] leading-relaxed text-navy">
          {es ? "No pagas nada ahora. Un farmacéutico confirma disponibilidad, receta (si aplica), total y hora de entrega por WhatsApp." : "You pay nothing now. A pharmacist confirms availability, prescription needs, the total and delivery time on WhatsApp."}
          {" "}{es ? `Envío gratis desde $${SITE.freeDeliveryFrom} USD.` : `Free delivery from $${SITE.freeDeliveryFrom} USD.`}
          {promo && <strong className="block pt-1">{es ? `${PHARMACY_PROMO.pct}% de descuento este mes: se aplica al total que te confirmamos.` : `${PHARMACY_PROMO.pct}% off this month: applied to the total we confirm.`}</strong>}
        </p>
        <p className="mt-3 text-[13px] text-slate-600">
          {es ? "¿Prefieres buscar en el catálogo o enviar tus datos por formulario?" : "Prefer to browse the catalog or use the full form?"}{" "}
          <Link href="/shop" onClick={close} className="font-semibold text-brand underline">{es ? "Catálogo" : "Catalog"}</Link>{" · "}
          <Link href="/request" onClick={close} className="font-semibold text-brand underline">{es ? "Formulario" : "Request form"}</Link>
        </p>
        <StickyActions>
          <button type="button" onClick={close} className="btn btn-outline">{es ? "Cerrar" : "Close"}</button>
          {ok
            ? <a href={wa} target="_blank" rel="noopener" className="btn flex-1 !bg-[#25d366] font-bold text-[#05301b] hover:!bg-[#2ee170]">{es ? "Enviar por WhatsApp" : "Send on WhatsApp"}</a>
            : <button type="button" disabled className="btn flex-1 !bg-slate-200 text-slate-500">{es ? "Escribe lo que necesitas" : "Write what you need"}</button>}
        </StickyActions>
      </div>
    </>
  );
}

