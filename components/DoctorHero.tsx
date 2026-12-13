import Image from "next/image";
import type { ReactNode } from "react";
import { DOCTOR } from "@/lib/team";

/**
 * PharmacyDoctors brand on the doctor pages (owner, 11 Dec 2026: "con branding de PharmacyDoctors"). The owner's medical
 * brand in Los Cabos: its mark and colors from the PharmacyDoctors site (green #15803d → teal #0f766e, ivory, navy), without
 * the "24/7" tagline, which this site does not use. The booking, price and payment stay on this page.
 */
export const PD = { name: "PharmacyDoctors", url: "https://www.pharmacydoctors.com" } as const;

export function PdMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs><linearGradient id="pd-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#22c55e" /><stop offset="1" stopColor="#0f766e" /></linearGradient></defs>
      <rect width="64" height="64" rx="17" fill="url(#pd-g)" />
      <path d="M25.5 13h13v12.5H51v13H38.5V51h-13V38.5H13v-13h12.5z" fill="#fff" />
      <path d="M32 23.5c3.6 4.3 5.5 7.2 5.5 9.6a5.5 5.5 0 0 1-11 0c0-2.4 1.9-5.3 5.5-9.6z" fill="#0f766e" />
    </svg>
  );
}

/** "Medical care by PharmacyDoctors" lockup. */
export function PdBadge({ es = false, className = "" }: { es?: boolean; className?: string }) {
  return (
    <p className={`inline-flex items-center gap-2.5 rounded-2xl border border-[#d7e7dd] bg-white/80 py-1.5 pl-1.5 pr-4 shadow-sm ${className}`}>
      <PdMark className="h-9 w-9 shrink-0" />
      <span className="leading-none">
        <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">{es ? "Atención médica de" : "Medical care by"}</span>
        <span className="mt-1 block font-serif text-[17px] font-bold tracking-tight text-[#1c1917]">Pharmacy<span className="text-[#0f766e]">Doctors</span></span>
      </span>
    </p>
  );
}

/** Book button colors in the PharmacyDoctors green (white text keeps 4.5:1 or better on both ends). */
export const PD_BUTTON = "btn border-0 bg-[linear-gradient(135deg,#15803d,#0f766e)] text-white shadow-md shadow-emerald-900/15 hover:brightness-110";

type Props = { es?: boolean; crumbs?: ReactNode; h1: string; lead: ReactNode; price: number; priceNote: string; cta: ReactNode; chips: string[]; note: ReactNode; ask: ReactNode };

/** Doctor page cover: the brand, the offer and the button first; the real doctor beside it (below the button on phones). */
export function DoctorHero({ es = false, crumbs, h1, lead, price, priceNote, cta, chips, note, ask }: Props) {
  const alt = es ? `${DOCTOR.name}, médico de PharmacyDoctors en Los Cabos` : `${DOCTOR.name}, PharmacyDoctors physician in Los Cabos`;
  const creds = es ? `Médico Cirujano y Partero, IPN · Cédula ${DOCTOR.license}` : `Physician and Surgeon, IPN · Mexican license ${DOCTOR.license}`;
  return (
    <section className="relative overflow-hidden bg-[#F7F5EF]">
      <div aria-hidden className="pointer-events-none absolute -right-40 -top-40 h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(closest-side,rgba(34,197,94,0.16),transparent)]" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 pb-6 pt-4 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12 lg:py-14">
        <div>
          {crumbs && <div className="mb-3 hidden sm:block">{crumbs}</div>}
          <PdBadge es={es} />
          <h1 className="mt-3 text-[1.75rem] font-extrabold leading-[1.12] tracking-tight text-[#152E43] md:text-5xl">{h1}</h1>
          <p className="mt-2 max-w-xl text-[15px] leading-snug text-slate-700 md:mt-4 md:text-lg">{lead}</p>
          <p className="mt-3 flex items-baseline gap-2 md:mt-5"><span className="text-4xl font-extrabold text-[#152E43] md:text-5xl">${price}</span><span className="text-sm text-slate-700">{priceNote}</span></p>
          <div id="hero-cta" className="mt-3 md:mt-5">{cta}</div>
          <ul className="mt-3 flex flex-wrap gap-2">
            {chips.map((c) => <li key={c} className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[13px] font-medium text-[#152E43] ring-1 ring-[#d7e7dd]"><span aria-hidden className="text-[#15803d]">✓</span>{c}</li>)}
          </ul>
          {/* Phones: the doctor in a compact card right under the button */}
          <div className="mt-4 flex items-center gap-3.5 rounded-2xl border border-[#d7e7dd] bg-white p-3 lg:hidden">
            <Image src={DOCTOR.photo} alt={alt} width={720} height={900} sizes="88px" loading="eager" className="h-[5.5rem] w-[5.5rem] shrink-0 rounded-xl object-cover object-top" />
            <div className="min-w-0 text-sm leading-snug">
              <p className="font-semibold text-[#152E43]">{DOCTOR.name}</p>
              <p className="text-slate-600">{creds}</p>
              <p className="mt-1 text-xs text-slate-500">{es ? "Al confirmar tu hora te decimos qué médico te atiende." : "We tell you which doctor will see you when we confirm your time."}</p>
              <a href="/doctor-consultation#doctor" hrefLang={es ? "en" : undefined} className="mt-1 inline-flex min-h-8 items-center text-xs font-semibold text-[#0f766e] underline underline-offset-2">{es ? "Formación y cédula (en inglés)" : "Training and license"}</a>
            </div>
          </div>
          <div className="mt-3 max-w-xl text-sm leading-snug text-slate-700">{note}</div>
          <div className="mt-1">{ask}</div>
        </div>
        {/* Desktop: the real portrait (cropped above the name band printed on the file), with the brand under it */}
        <figure className="relative mx-auto hidden w-full max-w-md lg:block">
          <div className="relative aspect-[720/640] overflow-hidden rounded-[2rem] bg-white shadow-xl shadow-emerald-950/10 ring-1 ring-[#d7e7dd]">
            <Image src={DOCTOR.photo} alt={alt} fill priority sizes="448px" className="object-cover object-top" />
          </div>
          <figcaption className="mx-6 -mt-8 flex items-center gap-3 rounded-2xl bg-white p-4 text-sm shadow-lg ring-1 ring-[#d7e7dd] relative">
            <PdMark className="h-10 w-10 shrink-0" />
            <span className="min-w-0">
              <span className="block font-semibold text-[#152E43]">{DOCTOR.name}</span>
              <span className="block text-slate-600">{creds}</span>
              <span className="block text-slate-600">{es ? "Español e inglés · PharmacyDoctors" : "English & Spanish · PharmacyDoctors"}</span>
              <a href="/doctor-consultation#doctor" hrefLang={es ? "en" : undefined} className="text-xs font-semibold text-[#0f766e] underline underline-offset-2">{es ? "Formación y cédula (en inglés)" : "Training and license"}</a>
            </span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
