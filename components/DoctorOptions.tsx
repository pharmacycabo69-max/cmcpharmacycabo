"use client";

import { useState, type ReactNode } from "react";
import { BookDoctorButton } from "@/components/BookDoctorButton";
import { StickyBar } from "@/components/StickyBar";
import { MEDICAL_PRICES } from "@/lib/team";

const svg = (d: ReactNode) => <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{d}</svg>;
/** One look per kind of visit, so the three are told apart at a glance: at your hotel (navy), by video (teal), at the clinic (sand). */
const LOOK = {
  "home-visit": { box: "bg-navy text-white", tag: "bg-brand-soft text-brand-dark", icon: svg(<><path d="M4 21V6l8-3 8 3v15M2 21h20M10 21v-5h4v5" /><path d="M8.5 9.5h.01M12 9.5h.01M15.5 9.5h.01M8.5 12.5h.01M12 12.5h.01M15.5 12.5h.01" /></>) },
  video: { box: "bg-brand text-white", tag: "bg-surface text-navy", icon: svg(<><rect x="2.5" y="6" width="13" height="12" rx="2.5" /><path d="m15.5 10.5 6-3v9l-6-3" /></>) },
  "clinic-visit": { box: "bg-sand text-navy", tag: "bg-sand text-navy", icon: svg(<><path d="M6 3v5a4 4 0 0 0 8 0V3M10 12v3a5 5 0 0 0 10 0v-2" /><circle cx="20" cy="11" r="2" /></>) },
} as const;

/**
 * Hotel visit, video or clinic, side by side (ref 08). Each button opens its own booking. Tapping a card selects it,
 * and the phone bar (`bar`) then offers that visit; with nothing selected it says "Choose visit type".
 */
export function DoctorOptions({ from, videoPay, es = false, bar }: { from: string; videoPay: boolean; es?: boolean; bar?: { wa: string; waLabel: string } }) {
  const P = MEDICAL_PRICES;
  const [sel, setSel] = useState<"home-visit" | "video" | "clinic-visit" | null>(null);
  const items = es ? [
    { id: "home-visit", t: "En tu hotel o villa", m: "Presencial, donde estás", d: "El médico va a Cabo San Lucas, el Corredor Turístico y San José del Cabo.", p: P.hotel, cta: "Reservar visita a hotel" },
    { id: "video", t: "Videoconsulta", m: videoPay ? "En línea" : "En línea, por solicitud", d: videoPay ? "Desde tu teléfono o computadora. Sin exploración física." : "Desde tu teléfono o computadora, sin exploración física. No se cobra al solicitarla.", p: P.video, cta: videoPay ? "Reservar videoconsulta" : "Solicitar videoconsulta" },
    { id: "clinic-visit", t: "En la clínica", m: "Presencial, en el Centro", d: "Con exploración física, en Cabo Walk-In Clinic, Cabo San Lucas.", p: P.clinic, cta: "Reservar en clínica" },
  ] as const : [
    { id: "home-visit", t: "At your hotel or villa", m: "In person, where you stay", d: "The doctor comes to Cabo San Lucas, the Tourist Corridor and San José del Cabo.", p: P.hotel, cta: "Book a hotel visit" },
    { id: "video", t: "Video consultation", m: videoPay ? "Online" : "Online, by request", d: videoPay ? "From your phone or laptop. No physical exam." : "From your phone or laptop, with no physical exam. Nothing is charged when you ask.", p: P.video, cta: videoPay ? "Book a video visit" : "Request a video visit" },
    { id: "clinic-visit", t: "At the clinic", m: "In person, in Centro", d: "With a physical exam, at Cabo Walk-In Clinic, Cabo San Lucas.", p: P.clinic, cta: "Book a clinic visit" },
  ] as const;
  const chosen = items.find((o) => o.id === sel);
  return (
    <>
    <ul id="doctor-options" className="grid scroll-mt-20 gap-3 md:grid-cols-3 md:gap-4">
      {items.map((o) => {
        const k = LOOK[o.id];
        const on = sel === o.id;
        return (
          <li key={o.id} id={o.id === "clinic-visit" ? "clinic" : o.id === "video" ? "video" : undefined} onClick={() => setSel(o.id)}
            className={`flex scroll-mt-24 flex-col overflow-hidden rounded-[14px] border bg-white shadow-sm transition ${on ? "border-brand ring-2 ring-brand/30" : "border-line"}`}>
            <div className="flex cursor-pointer items-center gap-3 p-4 pb-0 md:p-5 md:pb-0">
              <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${k.box}`}>{k.icon}</span>
              <div className="min-w-0 flex-1">
                <h2 className="text-lg font-semibold leading-tight text-navy">{o.t}</h2>
                <p className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${k.tag}`}>{o.m}</p>
              </div>
              <span className="whitespace-nowrap text-right text-2xl font-extrabold leading-none text-brand">${o.p}<span className="block text-xs font-medium text-slate-500">USD</span></span>
            </div>
            <div className="flex flex-1 flex-col p-4 pt-3 md:p-5 md:pt-3">
              <p className="mb-3 text-sm leading-snug text-slate-600">{o.d}</p>
              <BookDoctorButton service={o.id} label={o.cta} className={`btn mt-auto w-full justify-center ${o.id === "home-visit" ? "btn-primary" : "btn-outline"}`} from={from} videoPay={videoPay} />
            </div>
          </li>
        );
      })}
    </ul>
    {bar && (
      <StickyBar hideFor="#doctor-options" wa={bar.wa} waLabel={bar.waLabel}>
        {chosen ? <>
          <p className="shrink-0 text-xs leading-tight text-slate-600">{chosen.t}<b className="block text-lg leading-tight text-navy">${chosen.p} USD</b></p>
          <a href={`#book-${chosen.id}`} className="btn btn-primary flex-1 !px-3">{chosen.cta}</a>
        </> : <>
          <p className="shrink-0 text-xs leading-tight text-slate-600">{es ? "Desde" : "From"}<b className="block text-lg leading-tight text-navy">${P.video} USD</b></p>
          <a href="#doctor-options" className="btn btn-primary flex-1 !px-3">{es ? "Elige el tipo de consulta" : "Choose visit type"}</a>
        </>}
      </StickyBar>
    )}
    </>
  );
}
