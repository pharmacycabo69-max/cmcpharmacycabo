import type { Metadata } from "next";
import { HotelConcierge } from "@/components/HotelConcierge";
import Image from "next/image";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { InsuranceNotice } from "@/components/InsuranceNotice";
import { RelatedServices } from "@/components/RelatedServices";
import { JsonLd, clinicId, clinicSchema, faqSchema, orgId } from "@/lib/seo";
import Link from "next/link";
import { SITE, abs } from "@/lib/site";
import { DOCTOR, MEDICAL_PRICES } from "@/lib/team";
import { DoctorOptions } from "@/components/DoctorOptions";
import { videoPaymentsEnabled, type DoctorServiceId } from "@/lib/booking";
import { ES_CONSULT, languages } from "@/lib/lang";
import { WA, waHref } from "@/lib/whatsapp";

/**
 * Medical services (master data §2, D12, D17: USD, taxes included). Replaces the imported page, which showed
 * placeholder doctor/reviews and an "AI doctor". Team data: lib/team.ts.
 */
export const metadata: Metadata = {
  title: { absolute: "English-Speaking Doctors in Cabo San Lucas | CMC" },
  description:
    "Compare hotel visits, clinic appointments and video consultations. See the price and choose where you want to speak with a doctor.",
  alternates: { canonical: "/doctor-consultation", languages: languages("/doctor-consultation") },
  openGraph: { url: "/doctor-consultation", title: "English-Speaking Doctors in Cabo San Lucas | CMC" },
};

const SERVICES: { id: DoctorServiceId; name: string; price: number; url: string }[] = [
  { id: "home-visit", name: "Doctor at your hotel or villa", price: MEDICAL_PRICES.hotel, url: "/hotel-doctor-cabo" },
  { id: "video", name: "Video consultation", price: MEDICAL_PRICES.video, url: "/doctor-consultation" },
  { id: "clinic-visit", name: "Clinic visit", price: MEDICAL_PRICES.clinic, url: "/doctor-consultation" },
];

const steps = (videoPay: boolean) => [
  ["Book online", `Choose the service and a preferred time (Los Cabos time). ${videoPay ? "You pay by card when you book." : "Hotel and clinic visits are paid by card when you book; video consultations are a request, nothing charged online."}`],
  ["We confirm", "We confirm the doctor and the exact time on WhatsApp. If we cannot attend you, we refund 100%."],
  ["Consultation", "The doctor assesses you and, when appropriate, gives you a prescription valid in Mexico."],
  ["Medicine delivered", "If you need medicine, our pharmacy delivers it to you, every day 8:00 am – 11:30 pm."],
];

const FAQ = [
  { q: "How much does a doctor visit cost in Cabo?", a: "A doctor at your hotel or villa is $189, a video consultation $59 and a clinic visit $99. Prices are in US dollars and include taxes. Medicine and tests are quoted separately." },
  { q: "Can I see a doctor online in Cabo?", a: "Yes, by video call from your phone or laptop, in English or Spanish. There is no physical exam, so the doctor may tell you that you need to be seen in person." },
  { q: "Should I choose a hotel visit, a video consultation or the clinic?", a: `If you may need a physical exam, choose a visit at your hotel ($${MEDICAL_PRICES.hotel}) or at the clinic ($${MEDICAL_PRICES.clinic}). Video ($${MEDICAL_PRICES.video}) works for questions a doctor can answer without examining you. If you are not sure, ask us before you book.` },
  { q: "Where is the clinic?", a: `At ${DOCTOR.clinic}, our associated clinic at ${SITE.street.split(",")[0]}, Centro, Cabo San Lucas. Open every day from 9:00 am to 11:00 pm.` },
  { q: "Are you available after hours?", a: "You can book online at any time of day. The clinic is open every day from 9:00 am to 11:00 pm; hotel visits and video consultations are by appointment and we confirm the time with you." },
  { q: "Is this an emergency service?", a: "No. We provide general medical consultations by appointment. In an emergency, call 911 or go to the nearest hospital." },
  { q: "Can the doctor give me a prescription?", a: "Yes, when it is medically appropriate after the consultation. Prescription medicines can then be dispensed by our pharmacy and delivered to you." },
  { q: "Do you accept travel insurance?", a: "We accept international health and travel insurance from the United States and Canada, subject to policy verification and coverage confirmation. Contact our team before the visit to verify your eligibility and payment arrangements." },
];

export default function DoctorConsultation() {
  const videoPay = videoPaymentsEnabled();
  const offers = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Doctor consultations in Cabo San Lucas",
    itemListElement: SERVICES.map((s, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: { "@type": "Service", name: s.name, provider: { "@id": orgId }, areaServed: "Los Cabos", offers: { "@type": "Offer", price: s.price.toFixed(2), priceCurrency: "USD", url: abs(s.url) } },
    })),
  };
  const physician = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: DOCTOR.name,
    jobTitle: "Physician",
    knowsLanguage: DOCTOR.languages,
    alumniOf: { "@type": "CollegeOrUniversity", name: DOCTOR.school },
    hasCredential: { "@type": "EducationalOccupationalCredential", credentialCategory: "Cédula profesional (Mexico)", identifier: DOCTOR.license },
    worksFor: { "@type": "MedicalClinic", "@id": clinicId, name: DOCTOR.clinic },
    image: abs(DOCTOR.photo),
  };
  return (
    <div className="wrap max-w-5xl py-5 md:py-10">
      <JsonLd data={[offers, faqSchema(FAQ), physician, clinicSchema()]} />
      <Breadcrumbs items={[{ name: "Doctor consultation", href: "/doctor-consultation" }]} />
      <h1 className="mt-4 font-display text-[clamp(1.75rem,1.3rem+1.6vw,2.4rem)] font-bold leading-tight tracking-tight text-navy">See a doctor in Cabo San Lucas</h1>
      <p className="mb-4 mt-2 max-w-2xl text-slate-600">
        English-speaking doctors at your hotel, at the clinic or by video, by appointment. Prices in USD, taxes included.
      </p>
      <DoctorOptions from="/doctor-consultation" videoPay={videoPay} bar={{ wa: waHref(WA.doctor), waLabel: "Ask on WhatsApp" }} />
      <p className="mt-4 text-sm text-slate-600">
        Staying at a hotel or villa? <Link href="/hotel-doctor-cabo" className="font-semibold text-brand underline">How a hotel doctor visit works</Link>. Not sure which one? Read <Link href="/hotel-doctor-vs-video-consultation-cabo" className="font-semibold text-brand underline">hotel doctor or video consultation</Link>, or <a href={waHref(WA.doctor)} target="_blank" rel="noopener" className="font-semibold text-brand underline">ask on WhatsApp</a>. <span lang="es">En español: <Link href={ES_CONSULT} hrefLang="es" className="font-semibold text-brand underline">consulta médica</Link>.</span>
      </p>

      {/* Ref 05: the clinic visit in Centro, with directions, the doctor, insurance and tests one tap away */}
      <section id="clinic-visit" className="mt-10 scroll-mt-24" aria-labelledby="clinic-h">
        <h2 id="clinic-h" className="text-xl font-semibold text-navy">Clinic visit in Cabo San Lucas</h2>
        <div className="band-dark mt-4 rounded-[14px] p-5 sm:p-6">
          <div className="flex items-start gap-4">
            <svg viewBox="0 0 24 24" className="h-10 w-10 shrink-0 text-teal-200" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M4 21V6l8-3 8 3v15M2 21h20M10 21v-5h4v5" /><path d="M8.5 9.5h.01M12 9.5h.01M15.5 9.5h.01M8.5 12.5h.01M12 12.5h.01M15.5 12.5h.01" /></svg>
            <div className="min-w-0 flex-1">
              <p className="font-display text-lg font-bold">{DOCTOR.clinic}</p>
              <p className="text-sm text-white/80">{SITE.street.split(",")[0]}, Centro, Cabo San Lucas · By appointment</p>
              <p className="mt-2 font-display text-3xl font-extrabold">${MEDICAL_PRICES.clinic} <span className="text-base font-medium text-white/80">USD, taxes included</span></p>
            </div>
          </div>
          <a href="#book-clinic-visit" className="btn mt-4 w-full justify-center bg-white text-navy hover:bg-teal-50">Book a clinic visit</a>
        </div>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          <li><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${DOCTOR.clinic}, ${SITE.street}, Cabo San Lucas`)}`} target="_blank" rel="noopener" className="row-link"><span className="flex-1">Get directions (map)</span><span aria-hidden className="text-brand">›</span></a></li>
          <li><a href="#doctor" className="row-link"><span className="flex-1">Meet your doctor</span><span aria-hidden className="text-brand">›</span></a></li>
          <li><Link href="/international-insurance" className="row-link"><span className="flex-1">Check travel insurance <span className="font-normal text-slate-600">· subject to verification</span></span><span aria-hidden className="text-brand">›</span></Link></li>
          <li><Link href="/lab-tests-imaging" className="row-link"><span className="flex-1">Lab tests &amp; X-rays</span><span aria-hidden className="text-brand">›</span></Link></li>
        </ul>
        <p className="mt-2 text-xs text-slate-500">Availability: you choose a preferred time when you book and we confirm the exact time on WhatsApp.</p>
      </section>

      <section className="mt-10 grid scroll-mt-24 items-center gap-6 rounded-[14px] border border-line bg-white p-6 md:grid-cols-[240px_1fr]" aria-labelledby="doctor">
        {/* Photo supplied and assigned by the owner (24 Nov 2026) */}
        <Image src={DOCTOR.photo} alt={`${DOCTOR.name}, physician at ${DOCTOR.clinic}`} width={720} height={900} sizes="(min-width: 768px) 240px, 280px" loading="eager" className="mx-auto aspect-square w-full max-w-[240px] rounded-xl object-cover object-top shadow-sm" />
        <div>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">Our doctor</p>
        <h2 id="doctor" className="mt-1 scroll-mt-24 text-xl font-semibold">{DOCTOR.name}</h2>
        <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
          <div><dt className="text-slate-500">Degree</dt><dd className="font-medium">{DOCTOR.degree}</dd></div>
          <div><dt className="text-slate-500">University</dt><dd className="font-medium">{DOCTOR.school}</dd></div>
          <div><dt className="text-slate-500">Mexican professional license (cédula)</dt><dd className="font-medium">{DOCTOR.license}</dd></div>
          <div><dt className="text-slate-500">Languages</dt><dd className="font-medium">{DOCTOR.languages.join(" & ")}</dd></div>
          <div className="sm:col-span-2"><dt className="text-slate-500">Clinic</dt><dd className="font-medium">{DOCTOR.clinic} · {SITE.street.split(",")[0]}, Centro, Cabo San Lucas</dd></div>
        </dl>
        <p className="mt-3 text-xs text-slate-500">You can verify any Mexican professional license in the public registry of the Secretaría de Educación Pública (SEP).</p>
        </div>
      </section>

      <p className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
        <strong>Not an emergency service.</strong> For chest pain, trouble breathing, severe bleeding, loss of consciousness or any emergency, call <a href="tel:911" className="font-semibold underline">911</a> or go to the nearest hospital.
      </p>

      <section className="mt-12" aria-labelledby="how">
        <h2 id="how" className="text-xl font-semibold">How it works</h2>
        <ol className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps(videoPay).map(([t, d], i) => (
            <li key={t} className="rounded-2xl bg-brand-soft p-5">
              <p className="text-sm font-bold text-brand">Step {i + 1}</p>
              <p className="mt-1 font-semibold">{t}</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <div className="mt-12"><InsuranceNotice compact /></div>

      <RelatedServices current="/doctor-consultation" />

      <HotelConcierge topic="doctor" inset />

      <section className="mt-12" aria-labelledby="faq-h">
        <h2 id="faq-h" className="text-xl font-semibold">Frequently asked questions</h2>
        <div className="mt-4 divide-y divide-slate-200 border-y border-line">
          {FAQ.map((f) => (
            <details key={f.q} className="group py-4">
              <summary className="flex cursor-pointer items-center justify-between gap-4 font-medium">{f.q}<span aria-hidden className="text-brand transition group-open:rotate-45">+</span></summary>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
