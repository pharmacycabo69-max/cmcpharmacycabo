import type { Metadata } from "next";
import { HotelConcierge } from "@/components/HotelConcierge";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DoctorHero, PD, PD_BUTTON, PdMark } from "@/components/DoctorHero";
import { StickyBar } from "@/components/StickyBar";
import { InsuranceNotice } from "@/components/InsuranceNotice";
import { RelatedServices } from "@/components/RelatedServices";
import { JsonLd, faqSchema, orgId } from "@/lib/seo";
import { ES_DOCTOR, languages } from "@/lib/lang";
import { abs } from "@/lib/site";
import { WA, waHref } from "@/lib/whatsapp";
import { DOCTOR, MEDICAL_PRICES } from "@/lib/team";
import { BookDoctorButton } from "@/components/BookDoctorButton";
import { VISIT_POLICY } from "@/lib/policy";
import { videoPaymentsEnabled } from "@/lib/booking";
import { IV_DRIPS, ivPrice } from "@/lib/ivtherapy";

/**
 * Hotel doctor / house calls (master data §2: house call $189 USD, taxes included; D12/D17).
 * Distinct service and price from /doctor-consultation. No promise of immediate availability, no emergency
 * claims, no named visiting physician (assignment depends on availability). Medical care branded PharmacyDoctors
 * (owner, 11 Dec 2026); booking and payment stay here.
 */
export const metadata: Metadata = {
  title: { absolute: "Home & Hotel Doctor in Cabo San Lucas | CMC" },
  description:
    "Book an English-speaking doctor at your hotel, villa or home in Cabo San Lucas, the Tourist Corridor or San José del Cabo. Review visit fees and access.",
  alternates: { canonical: "/hotel-doctor-cabo", languages: languages("/hotel-doctor-cabo") },
  openGraph: { url: "/hotel-doctor-cabo", title: "Home & Hotel Doctor in Cabo San Lucas | CMC", images: [DOCTOR.photo] },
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
  ["English & Spanish", "Your visit and written instructions in the language you prefer."],
];

/** Not part of the visit price: always quoted before the client agrees. */
const APART = [
  ["Medicine", "Charged by our pharmacy. We confirm the price before delivering it, every day 8 am – 11:30 pm."],
  ["Lab tests and imaging", "We coordinate them if the doctor asks for them, and quote them first."],
  ["IV therapy", `A separate service, from $${ivPrice(IV_DRIPS[0], "mobile")} USD at your hotel, after a medical assessment.`],
];

/** Three different schedules visitors mix up. */
const HOURS = [
  ["Doctor visits", "By appointment. You choose a start time between 9 AM and 9 PM and we confirm the exact time."],
  ["Online booking", "Any time of day. The visit is set when we confirm it with you."],
  ["Medicine delivery", "Every day, 8 am – 11:30 pm. This is the pharmacy's schedule, not the doctor's."],
];

const REASONS = ["Stomach upset and traveler's diarrhea", "Sunburn and heat-related discomfort", "Cold, flu, sore throat or ear pain", "Allergies and skin irritation", "Prescription refills while you travel", "Questions about a medicine you take"];

const STEPS = [
  ["Book and pay", `Choose your area, hotel, villa or home and a preferred time, then pay $${MEDICAL_PRICES.hotel} USD by card (Stripe). You get a folio and Stripe emails your receipt.`],
  ["We confirm", "We confirm the doctor and the exact time on WhatsApp, and how to get in: at a hotel the doctor checks in at reception with your name and room; at a villa we agree on gate access. If we cannot attend you, we refund 100%."],
  ["The doctor visits", "Your doctor comes to you. If you need medicine, our pharmacy delivers it."],
];

const OPTIONS: [string, number, string, string, string][] = [
  ["At your hotel or villa", MEDICAL_PRICES.hotel, "An in-person exam without leaving where you stay. Cabo San Lucas, San José del Cabo and the Corridor.", "#book-home-visit", "Book a hotel visit"],
  ["Video consultation", MEDICAL_PRICES.video, "Advice from your phone, and a prescription when appropriate. No physical exam.", "/doctor-consultation#book-video", videoPaymentsEnabled() ? "Book a video visit" : "Request a video visit"],
  ["At the clinic", MEDICAL_PRICES.clinic, "An in-person exam at our associated clinic in Centro, Cabo San Lucas.", "/doctor-consultation#book-clinic-visit", "Book a clinic visit"],
];

const FAQ = [
  { q: "How much is a doctor visit at my hotel in Cabo?", a: `A doctor visit at your hotel, villa or home costs $${MEDICAL_PRICES.hotel} USD, taxes included. A video consultation is $${MEDICAL_PRICES.video} and a clinic visit is $${MEDICAL_PRICES.clinic}.` },
  { q: "Where do you make house calls?", a: "In Cabo San Lucas, San José del Cabo and the Tourist Corridor: hotels, resorts, villas, vacation rentals and homes. Some properties ask visitors to register at the gate or front desk; we coordinate it with you." },
  { q: "Can you come to my resort in San José del Cabo?", a: `Yes. The doctor travels to resorts, hotels, villas and homes in San José del Cabo for the same $${MEDICAL_PRICES.hotel} USD. Give us the property and room when you book; we confirm the time and how to get in.` },
  { q: "What if my hotel denies access?", a: `If your hotel or property does not let the doctor in and we cannot see you, we refund 100%. It helps to ask reception about medical visitors first; if they need the doctor's name, we give it to you when we confirm. You can also choose a video consultation ($${MEDICAL_PRICES.video}) or the clinic ($${MEDICAL_PRICES.clinic}) instead.` },
  { q: "Can I cancel?", a: "Yes. Cancellation is free at least 24 hours before your visit: message us on WhatsApp with your folio." },
  { q: "Can the doctor come right now?", a: "Visits are by appointment. We confirm the doctor's availability and the time when you contact us. If it's an emergency, call 911." },
  { q: "Is there a doctor on call at night in Cabo?", a: "We don't offer an on-call doctor through the night. Hotel visits are by appointment and start between 9 AM and 9 PM, Los Cabos time, and our associated clinic in Centro, Cabo San Lucas is open every day from 9 AM to 11 PM. For an emergency at any hour, call 911." },
  { q: "What hours can I book a doctor visit?", a: "You can book online at any time of day. The visit itself is by appointment: you choose a preferred start time between 9 AM and 9 PM, Los Cabos time, and we confirm the doctor and the exact time on WhatsApp." },
  { q: "Is there a home doctor in Cabo for villas and residents?", a: `Yes. The same home doctor visit is available at villas, vacation rentals and private homes in Cabo San Lucas, San José del Cabo and the Corridor, for $${MEDICAL_PRICES.hotel} USD, taxes included.` },
  { q: "Is there an English-speaking doctor near me in Cabo?", a: `Yes. Wherever you are staying in Cabo San Lucas, San José del Cabo or the Tourist Corridor, a PharmacyDoctors physician can come to your hotel, villa or home by appointment ($${MEDICAL_PRICES.hotel} USD). If you prefer, see a doctor by video ($${MEDICAL_PRICES.video}) or at the clinic in Centro, Cabo San Lucas ($${MEDICAL_PRICES.clinic}).` },
  { q: "Who are PharmacyDoctors?", a: "PharmacyDoctors is the medical team of our network in Los Cabos. Its doctors see you at your hotel, villa or home, and CMC Pharmacy Cabo delivers any medicine they prescribe. You book and pay on this page." },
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
    provider: [{ "@id": orgId }, { "@type": "MedicalOrganization", name: PD.name, url: PD.url }],
    availableChannel: { "@type": "ServiceChannel", serviceUrl: abs("/hotel-doctor-cabo") },
    image: abs(DOCTOR.photo),
    areaServed: [{ "@type": "City", name: "Cabo San Lucas" }, { "@type": "City", name: "San José del Cabo" }, { "@type": "AdministrativeArea", name: "Los Cabos" }],
    offers: { "@type": "Offer", price: MEDICAL_PRICES.hotel.toFixed(2), priceCurrency: "USD", url: abs("/hotel-doctor-cabo") },
  };
  const doctor = {
    "@context": "https://schema.org", "@type": "Person", name: DOCTOR.name, jobTitle: "Physician and Surgeon", image: abs(DOCTOR.photo),
    knowsLanguage: ["en", "es"], alumniOf: { "@type": "CollegeOrUniversity", name: DOCTOR.school }, worksFor: { "@type": "MedicalOrganization", name: PD.name, url: PD.url },
  };
  return (
    <>
      <JsonLd data={[service, doctor, faqSchema(FAQ)]} />

      <DoctorHero
        crumbs={<Breadcrumbs items={[{ name: "Doctor consultation", href: "/doctor-consultation" }, { name: "Hotel doctor", href: "/hotel-doctor-cabo" }]} />}
        h1="Home & hotel doctor in Cabo"
        lead={<>House calls by an English-speaking PharmacyDoctors physician at your hotel, villa, Airbnb or home in <strong>Cabo San Lucas, the Tourist Corridor and San José del Cabo</strong>. Book online, choose your time and pay here.</>}
        price={MEDICAL_PRICES.hotel}
        priceNote="USD per visit, taxes included"
        cta={<BookDoctorButton service="home-visit" label="Book a doctor visit" className={`${PD_BUTTON} w-full justify-center !px-8 !py-3.5 sm:w-auto`} from="/hotel-doctor-cabo" videoPay={videoPaymentsEnabled()} />}
        chips={["English & Spanish", "Licensed in Mexico", "Prescription when appropriate"]}
        note={<p><strong>Hotel access and time:</strong> the doctor checks in at reception with your name and room (at a villa, we agree on the gate), and we confirm the exact time on WhatsApp after you book.</p>}
        ask={<a href={book} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center text-sm font-semibold text-[#0f766e] underline underline-offset-2">Ask on WhatsApp</a>}
      />
      <StickyBar hideFor="#hero-cta, #end-cta" wa={book} waLabel="Ask on WhatsApp">
        <p className="shrink-0 text-xs leading-tight text-slate-600"><b className="block text-lg leading-tight text-navy">${MEDICAL_PRICES.hotel} USD</b>per visit</p>
        <a href="#book-home-visit" className={`${PD_BUTTON} flex-1`}>Book a doctor visit</a>
      </StickyBar>

      <div className="wrap pt-6">
        {/* Ref 02: the other two ways to see a doctor, one tap away */}
        <ul className="mb-4 grid gap-3 sm:grid-cols-2" aria-label="Other ways to see a doctor">
          <li><Link href="/doctor-consultation#book-clinic-visit" className="row-link"><span className="flex-1">Clinic visit <span className="font-normal text-slate-600">· Centro, Cabo San Lucas</span></span><span className="text-lg font-bold text-brand">${MEDICAL_PRICES.clinic}</span><span aria-hidden className="text-brand">›</span></Link></li>
          <li><Link href="/doctor-consultation#book-video" className="row-link"><span className="flex-1">Video consultation <span className="font-normal text-slate-600">· {videoPaymentsEnabled() ? "online" : "request, no charge"}</span></span><span className="text-lg font-bold text-brand">${MEDICAL_PRICES.video}</span><span aria-hidden className="text-brand">›</span></Link></li>
        </ul>
        <p className="mb-4 text-sm text-slate-600">You pay by card when you book. {VISIT_POLICY}</p>
        <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
          <strong>Not an emergency service.</strong> For chest pain, trouble breathing, severe bleeding, loss of consciousness or any emergency, call <a href="tel:911" className="font-semibold underline">911</a> or go to the nearest hospital.
        </p>

        <section className="py-12" aria-labelledby="included">
          <h2 id="included" className="text-2xl font-bold tracking-tight md:text-3xl">What does a house call include?</h2>
          <p className="mt-2 text-slate-600">The consultation is ${MEDICAL_PRICES.hotel} USD, taxes included. Medicine, tests and other services are extras: we quote them before you agree.</p>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {INCLUDED.map(([t, d]) => (
              <li key={t} className="rounded-2xl border border-line bg-white p-5 shadow-sm">
                <p className="font-semibold"><span aria-hidden className="mr-2 text-[#15803d]">✓</span>{t}</p>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{d}</p>
              </li>
            ))}
          </ul>
        </section>

        <div className="grid gap-4 pb-8 md:grid-cols-2">
          <section className="rounded-2xl bg-surface p-5" aria-labelledby="apart">
            <h2 id="apart" className="text-lg font-bold">Quoted separately</h2>
            <dl className="mt-3 space-y-2.5 text-sm">{APART.map(([t, d]) => <div key={t}><dt className="font-semibold">{t}</dt><dd className="text-slate-600">{d}</dd></div>)}</dl>
          </section>
          <section className="rounded-2xl bg-surface p-5" aria-labelledby="hours">
            <h2 id="hours" className="text-lg font-bold">Hours, in Los Cabos time</h2>
            <dl className="mt-3 space-y-2.5 text-sm">{HOURS.map(([t, d]) => <div key={t}><dt className="font-semibold">{t}</dt><dd className="text-slate-600">{d}</dd></div>)}</dl>
          </section>
        </div>

        <section className="pb-10" aria-labelledby="resort">
          <h2 id="resort" className="text-2xl font-bold tracking-tight md:text-3xl">Can a doctor visit my resort?</h2>
          <div className="mt-3 max-w-3xl space-y-3 text-slate-700">
            <p>Usually, yes, but each property sets its own rules. Many resorts ask outside medical visitors to register at reception or security, and some need you, as the guest, to authorize the visit or meet the doctor in the lobby. At a villa or gated community we agree on the gate with you.</p>
            <p><strong>Who arrives:</strong> a licensed PharmacyDoctors physician; we tell you their name when we confirm. Vacation rentals and Airbnbs: send the address or location pin and how to get in.</p>
            <p>When you book, tell us the property and your room. When we confirm, we send you the doctor&apos;s name in case reception asks for it. We can&apos;t promise that a property will grant access or a set arrival time: we confirm the exact time with you on WhatsApp. {VISIT_POLICY}</p>
          </div>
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
            Staying in the San José hotel zone, downtown Cabo San Lucas or along the Tourist Corridor? Looking for a doctor near you? Send us your hotel name or location pin and your preferred time. If reception needs the doctor&apos;s name for access, let us know. We&apos;ll confirm the visit time and total with you.
          </p>
          <p className="mt-2 max-w-3xl text-sm text-slate-600">
            Step by step: <Link href="/how-to-book-a-doctor-at-your-hotel-san-jose-del-cabo" className="font-medium text-brand">how to book a doctor at your hotel or villa in San José del Cabo</Link>. Comparing options? <Link href="/hotel-doctor-vs-video-consultation-cabo" className="font-medium text-brand">Hotel doctor or video consultation</Link>. Still planning the trip? <Link href="/arrange-healthcare-before-cabo-trip" className="font-medium text-brand">What to arrange before you arrive</Link>. Need medicine afterwards? See our <Link href="/delivery-areas" className="font-medium text-brand">delivery areas</Link>. <span lang="es">En español: <Link href={ES_DOCTOR} hrefLang="es" className="font-medium text-brand">médico a domicilio en Los Cabos</Link>.</span> We are an independent service, not affiliated with any hotel.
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

        <section className="mb-6 rounded-3xl bg-[linear-gradient(135deg,#152E43,#0f4f4a)] px-6 py-10 text-center text-white md:px-12">
          <PdMark className="mx-auto mb-3 h-11 w-11" />
          <h2 className="text-2xl font-extrabold tracking-tight md:text-3xl">Book a PharmacyDoctors visit at your hotel</h2>
          <p className="mx-auto mt-2 max-w-xl text-white/80">Tell us where you are staying and when, and pay ${MEDICAL_PRICES.hotel} USD by card. Then we confirm the doctor and the time with you.</p>
          <div id="end-cta" className="mt-6 flex flex-wrap justify-center gap-3">
            <a href="#book-home-visit" className="btn bg-white !px-6 !py-3.5 text-brand hover:bg-surface">Book a hotel visit</a>
            <a href={book} target="_blank" rel="noopener" className="btn border border-white/40 !px-6 !py-3.5 text-white hover:bg-white/10">Ask on WhatsApp</a>
          </div>
        </section>

        <RelatedServices current="/hotel-doctor-cabo" />
        <div className="pb-8" />
      </div>
    </>
  );
}
