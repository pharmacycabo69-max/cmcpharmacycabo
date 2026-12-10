import type { Metadata } from "next";
import { HotelConcierge } from "@/components/HotelConcierge";
import Image from "next/image";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { InsuranceNotice } from "@/components/InsuranceNotice";
import { RelatedServices } from "@/components/RelatedServices";
import { JsonLd, faqSchema, orgId } from "@/lib/seo";
import { SITE, abs } from "@/lib/site";
import { DOCTOR } from "@/lib/team";
import { BookDoctorButton } from "@/components/BookDoctorButton";
import { videoPaymentsEnabled, type DoctorServiceId } from "@/lib/booking";

/**
 * Medical services (master data §2, D12, D17: USD, taxes included). Replaces the imported page, which showed
 * placeholder doctor/reviews and a 24/7 "AI doctor". Team data: lib/team.ts.
 */
export const metadata: Metadata = {
  title: { absolute: "English-Speaking Doctor Cabo San Lucas | Video $59" },
  description:
    "English-speaking doctor in Cabo San Lucas: video visit $59, clinic visit $99, hotel or villa visit $189 (USD, taxes included). By appointment.",
  alternates: { canonical: "/doctor-consultation" },
  openGraph: { url: "/doctor-consultation", images: ["/opengraph-image"] },
};

const wa = (text: string) => `${SITE.whatsapp}?text=${encodeURIComponent(text)}`;

const SERVICES: { id: DoctorServiceId; name: string; price: number; where: string; detail: string; cta: string; msg: string }[] = [
  {
    id: "video",
    name: "Video consultation",
    price: 59,
    where: "From your phone or laptop, wherever you are staying.",
    detail: "Advice, prescriptions when appropriate and referrals, without leaving your room.",
    cta: "Book a video consultation",
    msg: "Hi! I'd like to check availability for a video consultation with a doctor.",
  },
  {
    id: "clinic-visit",
    name: "Clinic visit",
    price: 99,
    where: `At ${DOCTOR.clinic}, our associated clinic in Centro, Cabo San Lucas (${SITE.street.split(",")[0]}). Every day 9:00 am – 11:00 pm.`,
    detail: "In-person consultation and physical examination.",
    cta: "Book a clinic visit",
    msg: "Hi! I'd like to check availability for a clinic visit with a doctor.",
  },
  {
    id: "home-visit",
    name: "Doctor at your hotel or villa",
    price: 189,
    where: "At your hotel, villa or home in Cabo San Lucas, San José del Cabo and the Corridor.",
    detail: "The doctor comes to you; we coordinate access with your hotel.",
    cta: "Book a hotel or home visit",
    msg: "Hi! I'd like to check availability for a doctor at my hotel.",
  },
];

const STEPS = [
  ["Book online", "Choose the service and a preferred time (Los Cabos time). Hotel and clinic visits are paid by card when you book; video consultations are a request, nothing charged online."],
  ["We confirm", "We confirm the doctor and the exact time on WhatsApp. If we cannot attend you, we refund 100%."],
  ["Consultation", "The doctor assesses you and, when appropriate, gives you a prescription valid in Mexico."],
  ["Medicine delivered", "If you need medicine, our pharmacy delivers it to you, every day 8:00 am – 11:30 pm."],
];

const FAQ = [
  { q: "How much does a doctor visit cost in Cabo?", a: "Video consultation $59, clinic visit $99 and a doctor at your hotel or villa $189. Prices are in US dollars and include taxes." },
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
      item: { "@type": "Service", name: s.name, provider: { "@id": orgId }, areaServed: "Los Cabos", offers: { "@type": "Offer", price: s.price.toFixed(2), priceCurrency: "USD", url: abs("/doctor-consultation") } },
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
    worksFor: { "@type": "MedicalClinic", name: DOCTOR.clinic },
    image: abs(DOCTOR.photo),
  };
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <JsonLd data={[offers, faqSchema(FAQ), physician]} />
      <Breadcrumbs items={[{ name: "Doctor consultation", href: "/doctor-consultation" }]} />
      <h1 className="mt-5 text-3xl font-bold tracking-tight md:text-4xl">English-speaking doctor in Cabo San Lucas</h1>
      <p className="mt-4 max-w-2xl text-slate-600">
        Bilingual general medical consultations by video, at our associated clinic or at your hotel or villa, by appointment. Prices in US dollars, taxes included.
      </p>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <BookDoctorButton service="video" label={`Book a video consultation · $${SERVICES[0].price}`} className="btn btn-primary !px-6 !py-3.5" from="/doctor-consultation" videoPay={videoPay} />
        <a href="#book-home-visit" className="btn btn-outline !px-5 !py-3.5">Doctor at your hotel · ${SERVICES[2].price}</a>
        <a href={wa("Hi! I'd like to check availability for a doctor consultation.")} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center font-semibold text-brand underline">Help on WhatsApp</a>
      </div>

      <ul className="mt-8 grid gap-5 md:grid-cols-3">
        {SERVICES.map((s) => (
          <li key={s.name} className="flex flex-col rounded-2xl border border-line bg-white p-6">
            <h2 className="text-lg font-semibold">{s.name}</h2>
            <p className="mt-1 text-3xl font-bold text-brand">${s.price}<span className="ml-1 text-sm font-medium text-slate-500">USD</span></p>
            <p className="mt-3 text-sm text-slate-700">{s.where}</p>
            <p className="mt-2 text-sm text-slate-600">{s.detail}</p>
            <div className="mt-auto pt-5">
              {s.id === "video"
                ? <a href="#book-video" className="btn btn-primary w-full justify-center">{s.cta}</a>
                : <BookDoctorButton service={s.id} label={s.cta} className="btn btn-primary w-full justify-center" from="/doctor-consultation" videoPay={videoPay} />}
              <a href={wa(s.msg)} target="_blank" rel="noopener" className="mt-2 block text-center text-sm font-semibold text-brand">Questions? WhatsApp</a>
            </div>
          </li>
        ))}
      </ul>

      <section className="mt-10 grid items-center gap-6 rounded-2xl border border-line bg-white p-6 md:grid-cols-[240px_1fr]" aria-labelledby="doctor">
        {/* Photo supplied and assigned by the owner (24 Nov 2026) */}
        <Image src={DOCTOR.photo} alt={`${DOCTOR.name}, physician at ${DOCTOR.clinic}`} width={720} height={900} sizes="(min-width: 768px) 240px, 100vw" className="mx-auto w-full max-w-[280px] rounded-xl object-cover shadow-sm" />
        <div>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">Your doctor</p>
        <h2 id="doctor" className="mt-1 text-xl font-semibold">{DOCTOR.name}</h2>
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
          {STEPS.map(([t, d], i) => (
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
