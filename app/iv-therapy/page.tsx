import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { photo } from "@/components/PageBanner";
import { HotelConcierge } from "@/components/HotelConcierge";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { IvMenu } from "@/components/IvMenu";
import { IvStart } from "@/components/IvStart";
import { BookingError } from "@/components/BookingError";
import { RelatedServices } from "@/components/RelatedServices";
import { JsonLd, faqSchema, orgId } from "@/lib/seo";
import { IV, IV_BOOKING_FAQ, IV_DRIPS, IV_FAQ, IV_GROUP, IV_PRICE_NOTES } from "@/lib/ivtherapy";
import { ES_IV, languages } from "@/lib/lang";
import { abs } from "@/lib/site";
import { WA, waHref } from "@/lib/whatsapp";
import { ivPrice } from "@/lib/ivtherapy";
import { hlabel } from "@/lib/cabotime";

export const metadata: Metadata = {
  title: { absolute: "Mobile IV Therapy in Cabo San Lucas & San José del Cabo | CMC" },
  description: "Book mobile IV therapy at your hotel or villa in Cabo San Lucas, San José del Cabo and the Corridor. Standard IV $159 per person, taxes included. Groups welcome.",
  alternates: { canonical: "/iv-therapy", languages: languages("/iv-therapy") },
  openGraph: { url: "/iv-therapy", images: [IV_DRIPS[0].image] },
};

const BENEFITS = [
  ["Medical assessment first", "Our team reviews your health history and rules out contraindications before any drip."],
  ["Licensed professionals", "Administered by a licensed nurse who monitors you during the session."],
  ["At your hotel or villa", "We come to you across Cabo San Lucas, San José del Cabo and the Corridor, by appointment."],
  ["Clear pricing", "At your hotel or villa: IV therapy $159, Total Wellness IV $189, NAD+ $279. USD, taxes included. You pay by card when you book; if we cannot attend you, we refund 100%."],
];
const STEPS = [
  ["Consult", "Short assessment with our medical team by phone or in person. We review your health history and rule out contraindications."],
  ["Drip", "A licensed nurse administers your IV at your hotel, villa or home, or in clinic. We confirm the time with you."],
  ["Recover", "Your nurse monitors you during the drip and gives you aftercare guidance. Effects vary from person to person."],
];
/** Coverage at the client's location (owner data). Anchors are linked from the hotel-doctor and area pages. */
const ZONES = [
  { id: "cabo-san-lucas", name: "Cabo San Lucas", d: "Marina, Pedregal, Médano Beach and the hotels and villas around town." },
  { id: "san-jose-del-cabo", name: "San José del Cabo", d: "Yes, we come to San José: the Hotel Zone, the Historic District and homes and villas in town. We confirm availability for your time on WhatsApp after you book." },
  { id: "tourist-corridor", name: "Tourist Corridor", d: "Resorts, villas and gated communities between both towns." },
];
const RESORT_STEPS = [
  ["At a hotel or resort", "Send us the resort name and your preferred time. Your concierge can confirm how a visiting nurse should enter."],
  ["At a villa or home", "Share the location pin and gate instructions, and who will meet the nurse at the gate."],
  ["Assessment and access", "Before the drip, our medical team reviews your health history. We confirm availability, access and the exact time with you; if we cannot attend you, we refund 100%."],
];
const ref = IV_DRIPS.find((d) => d.id === "hydration-boost") ?? IV_DRIPS[0];
const FACTS: [string, string][] = [
  ["First", "Medical assessment by phone or in person, before any drip"],
  ["Price", `Standard IV: $${ivPrice(ref, "mobile")} at your hotel or villa · $${ivPrice(ref, "clinic")} in clinic`],
  ["Groups", `${IV_GROUP.min} or more people: $${IV_GROUP.perPerson} per person at your hotel or villa`],
  ["Where", "Cabo San Lucas · San José del Cabo · Tourist Corridor"],
  ["When", `Start times ${hlabel(IV.hours[0])} – ${hlabel(IV.hours[IV.hours.length - 1])}, Los Cabos time, by appointment. Book online any time`],
];
const CARE = [
  ["Who comes to you", "A licensed nurse gives the IV and stays with you during the session. The service is booked and coordinated by CMC Pharmacy Cabo."],
  ["How the assessment is confirmed", "Our medical team reviews your health history by phone or in person before the drip. IV therapy is not right for everyone: the team decides if it is suitable for you."],
  ["What you arrange with the hotel", "Ask reception how a visiting nurse can enter, and tell us if they need a name to register. Each property sets its own rules, and we are not affiliated with any hotel."],
];
const ALL_FAQ = [...IV_BOOKING_FAQ, ...IV_FAQ];

export default function IvTherapy() {
  const wa = waHref(WA.iv);
  return (
    <>
      <JsonLd data={[
        faqSchema(ALL_FAQ),
        {
          "@context": "https://schema.org", "@type": "Service", name: "Mobile IV therapy in Los Cabos", serviceType: "IV therapy",
          provider: { "@id": orgId }, areaServed: ["Cabo San Lucas", "San José del Cabo", "Los Cabos"], url: abs("/iv-therapy"),
          hasOfferCatalog: { "@type": "OfferCatalog", name: "IV drip menu", itemListElement: IV_DRIPS.map((d) => ({ "@type": "Offer", price: d.priceUsd.toFixed(2), priceCurrency: "USD", itemOffered: { "@type": "Service", name: `${d.name} IV drip`, description: `${d.tagline} Includes: ${d.includes}.` } })) },
        },
      ]} />

      <section className="relative overflow-hidden bg-surface">
        {/* Desktop only: lazy + hidden means phones never download it */}
        <Image src={photo("bay").src} alt="" fill loading="lazy" quality={60} sizes="(min-width: 1024px) 60vw, 1px" className="hidden object-cover object-[50%_65%] lg:block" />
        <div className="absolute inset-0 hidden bg-gradient-to-r from-white from-30% via-white/80 via-50% to-transparent to-75% lg:block" aria-hidden />
        <div className="relative mx-auto grid max-w-[76rem] gap-8 px-4 pb-12 pt-6 lg:grid-cols-[1.1fr_1fr] lg:gap-12 lg:py-16">
          <div>
            <Breadcrumbs items={[{ name: "IV therapy", href: "/iv-therapy" }]} />
            <h1 className="mt-4 text-3xl font-bold leading-[1.1] tracking-tight md:text-5xl">Mobile IV Therapy at Your Hotel or Villa in Los Cabos</h1>
            <p className="mt-3 max-w-2xl text-slate-600 md:text-lg">IV hydration and vitamin drips, after a medical assessment. A licensed nurse comes to you in <strong>Cabo San Lucas, San José del Cabo and the Tourist Corridor</strong>.</p>
            <p className="mt-3"><span className="text-3xl font-extrabold text-brand">${ivPrice(ref, "mobile")}</span> <span className="text-sm text-slate-600">USD per person · Standard IV at your hotel or villa, taxes included</span></p>
            <div className="mt-4 flex flex-wrap gap-3">
              <a href="#book" className="btn btn-primary w-full !px-6 !py-3.5 sm:w-auto">Book mobile IV therapy</a>
              <a href={wa} target="_blank" rel="noopener" className="btn btn-outline hidden sm:inline-flex">Check availability on WhatsApp</a>
            </div>
            <p className="mt-3 max-w-xl text-sm text-slate-600">Choose your area and drip, pick a time and pay by card. Our medical team reviews your health history first, then we confirm the nurse and hotel access on WhatsApp. <a href={wa} target="_blank" rel="noopener" className="font-semibold text-brand underline sm:hidden">Check availability on WhatsApp</a></p>
            <dl className="mt-5 hidden gap-2 text-sm lg:grid">
              {FACTS.map(([t, d]) => <div key={t} className="flex gap-2 rounded-lg border border-line bg-white px-3 py-2"><dt className="w-16 shrink-0 font-semibold text-brand">{t}</dt><dd className="text-slate-700">{d}</dd></div>)}
            </dl>
          </div>
          <div>
            <IvStart price={ivPrice(ref, "mobile")} />
            <dl className="mt-5 grid gap-2 text-sm lg:hidden">
              {FACTS.map(([t, d]) => <div key={t} className="flex gap-2 rounded-lg bg-white px-3 py-2 shadow-sm"><dt className="w-16 shrink-0 font-semibold text-brand">{t}</dt><dd className="text-slate-700">{d}</dd></div>)}
            </dl>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="why">
        <h2 id="why" className="h2">IV drip at your hotel: what to expect</h2>
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map(([t, d]) => <li key={t} className="rounded-xl border border-line p-5"><h3 className="font-semibold">{t}</h3><p className="mt-2 text-sm text-slate-600">{d}</p></li>)}
        </ul>
      </section>

      <section id="drips" className="scroll-mt-20 bg-surface" aria-labelledby="menu">
        <div className="section">
          <BookingError />
          <h2 id="menu" className="h2">Our IV drip menu</h2>
          <p className="mt-3 max-w-2xl text-slate-600">At your hotel or villa: $159 per IV therapy, Total Wellness IV (Myers) $189, NAD+ $279. Prices in USD, taxes included. {IV_PRICE_NOTES.inClinic} {IV_PRICE_NOTES.groups} Pick a drip and a time, then pay by card to book (optional tip). If we cannot attend you, we refund 100%.</p>
          <IvMenu drips={IV_DRIPS} />
        </div>
      </section>

      <section className="bg-surface" aria-labelledby="how">
        <div className="section">
          <h2 id="how" className="h2">How it works</h2>
          <ol className="mt-8 grid gap-6 md:grid-cols-3">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="rounded-xl bg-white p-6 shadow-sm">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">{i + 1}</span>
                <h3 className="mt-4 font-semibold">{t}</h3><p className="mt-2 text-sm leading-relaxed text-slate-600">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <HotelConcierge topic="iv" />

      <section id="coverage" className="section scroll-mt-20" aria-labelledby="zones">
        <h2 id="zones" className="h2">Mobile IV therapy in Cabo San Lucas and San José del Cabo</h2>
        <p className="mt-3 max-w-2xl text-slate-600">For a hotel appointment, send us the resort name and your preferred time. Your concierge can confirm how a visiting nurse should enter. If you&apos;re staying in a villa, share the location pin and gate instructions. Our team will confirm availability and access with you. Same prices in every area.</p>
        <ul className="mt-6 grid gap-4 md:grid-cols-3">
          {ZONES.map((z) => (
            <li key={z.id} id={z.id} className="scroll-mt-24 rounded-xl border border-line p-5">
              <h3 className="font-semibold">IV therapy in {z.name}</h3>
              <p className="mt-1 text-sm text-slate-600">{z.d}</p>
              <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold">
                <a href="#drips" className="text-brand">See drips &amp; book</a>
                <a href={`/hotel-doctor-cabo#${z.id}`} className="text-brand">Need a doctor at your hotel?</a>
              </p>
            </li>
          ))}
        </ul>
        <h3 className="mt-10 text-xl font-semibold">How to book from a resort or villa</h3>
        <ol className="mt-4 grid gap-4 md:grid-cols-3">
          {RESORT_STEPS.map(([t, d], i) => (
            <li key={t} className="rounded-xl border border-line p-5"><span className="text-sm font-bold text-brand">{i + 1}</span><p className="mt-1 font-semibold">{t}</p><p className="mt-1 text-sm leading-relaxed text-slate-600">{d}</p></li>
          ))}
        </ol>
        <p className="mt-6 text-sm text-slate-600">Read more: <Link href="/iv-therapy-at-your-resort-cabo" className="font-semibold text-brand">Can I book IV therapy at my resort?</Link> · <Link href="/mobile-iv-therapy-cost-los-cabos" className="font-semibold text-brand">How much does it cost?</Link> · <Link href="/group-iv-therapy-villa-cabo" className="font-semibold text-brand">Group IV at a villa</Link></p>
        <p className="mt-4 text-sm text-slate-600">East Cape and other areas: by arrangement, <a href={wa} target="_blank" rel="noopener" className="font-semibold text-brand">ask on WhatsApp</a>.</p>
        <p lang="es" className="mt-4 rounded-xl bg-surface p-4 text-sm text-slate-700"><strong>¿Prefieres español?</strong> Precios y reserva en <Link href={ES_IV} hrefLang="es" className="font-semibold text-brand">sueros a domicilio en Los Cabos</Link>.</p>
      </section>

      <section className="mx-auto max-w-3xl px-4 pb-4" aria-labelledby="safety">
        <h2 id="safety" className="h2">Who provides your IV therapy</h2>
        <dl className="mt-6 space-y-4">
          {CARE.map(([t, d]) => <div key={t} className="rounded-xl border border-line p-5"><dt className="font-semibold">{t}</dt><dd className="mt-1 text-sm leading-relaxed text-slate-600">{d}</dd></div>)}
        </dl>
        <div className="prose-cmc mt-5">
          <p>A medical consultation is <strong>required</strong> before your first treatment. We screen for contraindications including pregnancy and breastfeeding, advanced chronic kidney disease, decompensated heart failure, known allergies to IV components, hemochromatosis (for iron-containing formulas) and G6PD deficiency (for high-dose vitamin C).</p>
          <p>This service is not a substitute for medical care. If you have an active medical condition, consult your primary healthcare provider before booking. Not for emergencies — call 911.</p>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-12" aria-labelledby="faq">
        <h2 id="faq" className="h2 text-center">IV therapy questions, answered</h2>
        <div className="mt-8 divide-y divide-slate-200 rounded-xl border border-line">
          {ALL_FAQ.map((f) => (
            <details key={f.q} className="group p-5">
              <summary className="flex cursor-pointer items-center justify-between gap-4 font-medium">{f.q}<span aria-hidden className="text-brand transition group-open:rotate-45">+</span></summary>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
      <div className="mx-auto max-w-6xl px-4 pb-14"><RelatedServices current="/iv-therapy" /></div>
    </>
  );
}
