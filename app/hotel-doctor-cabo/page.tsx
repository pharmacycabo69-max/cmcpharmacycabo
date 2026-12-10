import type { Metadata } from "next";
import { HotelConcierge } from "@/components/HotelConcierge";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import Image from "next/image";
import { InsuranceNotice } from "@/components/InsuranceNotice";
import { RelatedServices } from "@/components/RelatedServices";
import { JsonLd, faqSchema, orgId } from "@/lib/seo";
import { ES_DOCTOR, languages } from "@/lib/lang";
import { abs } from "@/lib/site";
import { WA, waHref } from "@/lib/whatsapp";
import { DOCTOR, MEDICAL_PRICES } from "@/lib/team";
import { BookDoctorButton } from "@/components/BookDoctorButton";
import { videoPaymentsEnabled } from "@/lib/booking";

/**
 * Hotel doctor / house calls (master data §2: house call $189 USD, taxes included; D12/D17).
 * Distinct service and price from /doctor-consultation. No promise of immediate availability, no emergency
 * claims, no named visiting physician (assignment depends on availability).
 */
export const metadata: Metadata = {
  title: { absolute: "Hotel Doctor in Cabo San Lucas & San José del Cabo | $189" },
  description:
    "Book an English-speaking doctor at your hotel or villa in Cabo San Lucas, San José del Cabo or the Corridor. House call $189 USD, taxes included. By appointment.",
  alternates: { canonical: "/hotel-doctor-cabo", languages: languages("/hotel-doctor-cabo") },
  openGraph: { url: "/hotel-doctor-cabo", images: ["/opengraph-image"] },
};

const book = waHref(WA.hotelDoctor);

/** Areas served at the client's location (same wording as the IV page). The doctor travels: no premises claimed there. */
const AREAS = [
  { id: "cabo-san-lucas", name: "Cabo San Lucas", d: "Marina, Médano Beach, Pedregal, Centro and the hotels toward the Corridor." },
  { id: "san-jose-del-cabo", name: "San José del Cabo", d: "Yes, the doctor travels to San José: the Hotel Zone, the Historic District, and homes and villas in town. Same price. We confirm availability for your time on WhatsApp after you book." },
  { id: "tourist-corridor", name: "Tourist Corridor", d: "Resorts, villas and gated communities between both towns." },
];

const INCLUDED = [
  ["Consultation at your door", "A general medical consultation and examination at your hotel, villa or home."],
  ["Prescription when appropriate", "If medicine is needed, the doctor can issue a prescription valid in Mexico."],
  ["Medicine delivered", "Our pharmacy brings your prescription to you, every day 8 am – 11:30 pm."],
  ["Tests if needed", "We can coordinate lab tests or imaging and tell you the quote before you book."],
  ["Total price in writing", `$${MEDICAL_PRICES.hotel} USD, taxes included. We confirm the price and time before the visit.`],
  ["English & Spanish", "Your visit and written instructions in the language you prefer."],
];

const REASONS = ["Stomach upset and traveler's diarrhea", "Sunburn and heat-related discomfort", "Cold, flu, sore throat or ear pain", "Allergies and skin irritation", "Prescription refills while you travel", "Questions about a medicine you take"];

const STEPS = [
  ["Book and pay", `Choose your area, hotel, villa or home and a preferred time, then pay $${MEDICAL_PRICES.hotel} USD by card (Stripe). You get a folio and Stripe emails your receipt.`],
  ["We confirm", "We confirm the doctor, the exact time and access to your room or property on WhatsApp. If we cannot attend you, we refund 100%."],
  ["The doctor visits", "Your doctor comes to you. If you need medicine, our pharmacy delivers it."],
];

const OPTIONS: [string, number, string, string, string][] = [
  ["At your hotel or villa", MEDICAL_PRICES.hotel, "An in-person exam without leaving where you stay. Cabo San Lucas, San José del Cabo and the Corridor.", "#book-home-visit", "Book a hotel doctor"],
  ["Video consultation", MEDICAL_PRICES.video, "Advice from your phone, and a prescription when appropriate. No physical exam.", "/doctor-consultation#book-video", "Request a video visit"],
  ["At the clinic", MEDICAL_PRICES.clinic, "An in-person exam at our associated clinic in Centro, Cabo San Lucas.", "/doctor-consultation#book-clinic-visit", "Book a clinic visit"],
];

const FAQ = [
  { q: "How much is a doctor visit at my hotel in Cabo?", a: `A doctor visit at your hotel, villa or home costs $${MEDICAL_PRICES.hotel} USD, taxes included. A video consultation is $${MEDICAL_PRICES.video} and a clinic visit is $${MEDICAL_PRICES.clinic}.` },
  { q: "Where do you make house calls?", a: "In Cabo San Lucas, San José del Cabo and the Tourist Corridor: hotels, resorts, villas, vacation rentals and homes. Some properties ask visitors to register at the gate or front desk; we coordinate it with you." },
  { q: "What if my hotel or villa won't let the doctor in?", a: `Tell us when you book. If reception needs the doctor's name for access, we give it to you when we confirm the visit. If the property does not allow medical visitors, we can see you by video ($${MEDICAL_PRICES.video}) or at the clinic ($${MEDICAL_PRICES.clinic}).` },
  { q: "Can the doctor come right now?", a: "Visits are by appointment. We confirm the doctor's availability and the time when you contact us. If it's an emergency, call 911." },
  { q: "What hours can I book a doctor visit?", a: "You can book online at any time of day. The visit itself is by appointment: you choose a preferred start time between 9 AM and 9 PM, Los Cabos time, and we confirm the doctor and the exact time on WhatsApp." },
  { q: "Is there a home doctor in Cabo for villas and residents?", a: `Yes. The same home doctor visit is available at villas, vacation rentals and private homes in Cabo San Lucas, San José del Cabo and the Corridor, for $${MEDICAL_PRICES.hotel} USD, taxes included.` },
  { q: "Is this an emergency service?", a: "No. For chest pain, trouble breathing, severe bleeding, loss of consciousness or any emergency, call 911 or go to the nearest hospital." },
  { q: "Can I get a prescription?", a: "Yes, when it is medically appropriate after the consultation. Our pharmacy can then deliver the medicine to your hotel." },
  { q: "Do you accept travel insurance?", a: "We accept international health and travel insurance from the United States and Canada, subject to policy verification and coverage confirmation. Contact our team before the visit to verify your eligibility and payment arrangements." },
];

export default function HotelDoctor() {
  const service = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Doctor visit at your hotel or villa in Los Cabos",
    serviceType: "House call doctor",
    provider: { "@id": orgId },
    areaServed: [{ "@type": "City", name: "Cabo San Lucas" }, { "@type": "City", name: "San José del Cabo" }, { "@type": "AdministrativeArea", name: "Los Cabos" }],
    offers: { "@type": "Offer", price: MEDICAL_PRICES.hotel.toFixed(2), priceCurrency: "USD", url: abs("/hotel-doctor-cabo") },
  };
  return (
    <>
      <JsonLd data={[service, faqSchema(FAQ)]} />

      <section className="bg-surface">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-12 pt-8 md:grid-cols-2 md:pb-16">
          <div>
            <Breadcrumbs items={[{ name: "Doctor consultation", href: "/doctor-consultation" }, { name: "Hotel doctor", href: "/hotel-doctor-cabo" }]} />
            <p className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-brand">House calls · Los Cabos</p>
            <h1 className="mt-2 text-4xl font-extrabold leading-[1.1] tracking-tight md:text-5xl">English-speaking hotel doctor in Cabo San Lucas &amp; San José del Cabo</h1>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-slate-600">A doctor comes to your hotel, villa or home in Cabo San Lucas, San José del Cabo and the Tourist Corridor. By appointment.</p>
            <p className="mt-4 flex items-baseline gap-2"><span className="text-4xl font-extrabold text-brand md:text-5xl">${MEDICAL_PRICES.hotel}</span><span className="text-slate-500">USD · taxes included</span></p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <BookDoctorButton service="home-visit" label="Book a hotel doctor" className="btn btn-primary !px-6 !py-3.5" from="/hotel-doctor-cabo" videoPay={videoPaymentsEnabled()} />
              <a href={book} target="_blank" rel="noopener" className="btn btn-outline !px-5 !py-3.5">Help on WhatsApp</a>
            </div>
            <p className="mt-3 text-sm text-slate-500">Pay by card when you book. Then we confirm the doctor, your time and resort access on WhatsApp; if we cannot attend you, we refund 100%. Or see <Link href="/doctor-consultation" className="font-medium text-brand">video ${MEDICAL_PRICES.video} · clinic ${MEDICAL_PRICES.clinic}</Link>.</p>
          </div>
          <figure className="relative mx-auto w-full max-w-sm">
            <Image src={DOCTOR.photo} alt={`${DOCTOR.name}, physician at ${DOCTOR.clinic}`} width={720} height={900} priority sizes="(min-width: 768px) 384px, 90vw" className="aspect-[4/5] w-full rounded-3xl object-cover shadow-xl shadow-navy/15" />
            <figcaption className="absolute -bottom-4 left-4 right-4 rounded-2xl bg-white p-4 text-sm shadow-lg ring-1 ring-line"><span className="block font-semibold text-navy">{DOCTOR.name}</span><span className="text-slate-600">{DOCTOR.clinic} · English &amp; Spanish</span></figcaption>
          </figure>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4">
        <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
          <strong>Not an emergency service.</strong> For chest pain, trouble breathing, severe bleeding, loss of consciousness or any emergency, call <a href="tel:911" className="font-semibold underline">911</a> or go to the nearest hospital.
        </p>

        <section className="py-12" aria-labelledby="included">
          <h2 id="included" className="text-2xl font-bold tracking-tight md:text-3xl">What a hotel visit includes</h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {INCLUDED.map(([t, d]) => (
              <li key={t} className="rounded-2xl border border-line bg-white p-5 shadow-sm">
                <p className="font-semibold"><span aria-hidden className="mr-2 text-brand">✓</span>{t}</p>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{d}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="py-4" aria-labelledby="reasons">
          <h2 id="reasons" className="text-2xl font-bold tracking-tight">Common reasons visitors call a doctor</h2>
          <p className="mt-2 text-slate-600">Examples only, not a complete list. Your doctor decides what is appropriate after assessing you.</p>
          <ul className="mt-5 flex flex-wrap gap-2.5">
            {REASONS.map((r) => <li key={r} className="rounded-full bg-surface px-4 py-2 text-sm font-medium text-navy">{r}</li>)}
          </ul>
        </section>

        <section className="py-12" aria-labelledby="how">
          <h2 id="how" className="text-2xl font-bold tracking-tight md:text-3xl">How it works</h2>
          <ol className="mt-6 grid gap-4 md:grid-cols-3">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="rounded-2xl bg-surface p-5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-sm font-bold text-brand shadow-sm">{i + 1}</span>
                <p className="mt-3 font-semibold">{t}</p>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{d}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="pb-8" aria-labelledby="options">
          <h2 id="options" className="text-2xl font-bold tracking-tight md:text-3xl">Hotel visit, video or clinic?</h2>
          <ul className="mt-6 grid gap-4 md:grid-cols-3">
            {OPTIONS.map(([t, price, d, href, cta]) => (
              <li key={t} className="flex flex-col rounded-2xl border border-line bg-white p-5">
                <h3 className="font-semibold">{t}</h3>
                <p className="mt-1 text-2xl font-bold text-brand">${price} <span className="text-sm font-medium text-slate-500">USD</span></p>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{d}</p>
                <p className="mt-3 text-sm font-semibold">{href.startsWith("#") ? <a href={href} className="text-brand">{cta}</a> : <Link href={href} className="text-brand">{cta}</Link>}</p>
              </li>
            ))}
          </ul>
        </section>

        <HotelConcierge topic="hotel-doctor" inset />

        <section id="coverage" className="scroll-mt-20 py-4" aria-labelledby="where">
          <h2 id="where" className="text-2xl font-bold tracking-tight">Doctor house calls in Cabo San Lucas and San José del Cabo</h2>
          <p className="mt-2 max-w-3xl text-slate-600">
            Staying in the San José hotel zone, downtown Cabo San Lucas or along the Tourist Corridor? Send us your hotel name or location pin and your preferred time. If reception needs the doctor&apos;s name for access, let us know. We&apos;ll confirm the visit time and total with you.
          </p>
          <p className="mt-2 max-w-3xl text-sm text-slate-600">
            Step by step: <Link href="/how-to-book-a-doctor-at-your-hotel-san-jose-del-cabo" className="font-medium text-brand">how to book a doctor at your hotel or villa in San José del Cabo</Link>. Need medicine afterwards? See our <Link href="/delivery-areas" className="font-medium text-brand">delivery areas</Link>. <span lang="es">En español: <Link href={ES_DOCTOR} hrefLang="es" className="font-medium text-brand">médico a domicilio en Los Cabos</Link>.</span> We are an independent service, not affiliated with any hotel.
          </p>
          <ul className="mt-5 grid gap-4 md:grid-cols-3">
            {AREAS.map((a) => (
              <li key={a.id} id={a.id} className="scroll-mt-24 rounded-2xl border border-line bg-white p-5">
                <h3 className="font-semibold">Hotel doctor in {a.name}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{a.d}</p>
                <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold">
                  <a href="#book-home-visit" className="text-brand">Book a doctor at your hotel</a>
                  <Link href={`/iv-therapy#${a.id}`} className="text-brand">See mobile IV options</Link>
                </p>
              </li>
            ))}
          </ul>
        </section>

        <div className="mt-12"><InsuranceNotice compact /></div>

        <section className="py-12" aria-labelledby="faq-h">
          <h2 id="faq-h" className="text-2xl font-bold tracking-tight md:text-3xl">Frequently asked questions</h2>
          <div className="mt-5 divide-y divide-slate-200 border-y border-line">
            {FAQ.map((f) => (
              <details key={f.q} className="group py-4">
                <summary className="flex cursor-pointer items-center justify-between gap-4 font-medium">{f.q}<span aria-hidden className="text-brand transition group-open:rotate-45">+</span></summary>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="mb-6 rounded-3xl bg-navy px-6 py-10 text-center text-white md:px-12">
          <h2 className="text-2xl font-extrabold tracking-tight md:text-3xl">Book a doctor at your hotel</h2>
          <p className="mx-auto mt-2 max-w-xl text-white/80">Tell us where you are staying and when, and pay ${MEDICAL_PRICES.hotel} USD by card. Then we confirm the doctor and the time with you.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <a href="#book-home-visit" className="btn bg-white !px-6 !py-3.5 text-brand hover:bg-surface">Book a hotel doctor</a>
            <a href={book} target="_blank" rel="noopener" className="btn border border-white/40 !px-6 !py-3.5 text-white hover:bg-white/10">Help on WhatsApp</a>
          </div>
        </section>

        <RelatedServices current="/hotel-doctor-cabo" />
        <div className="pb-8" />
      </div>
    </>
  );
}
