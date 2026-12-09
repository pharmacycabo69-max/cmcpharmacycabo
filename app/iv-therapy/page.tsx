import type { Metadata } from "next";
import { HotelConcierge } from "@/components/HotelConcierge";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { IvMenu } from "@/components/IvMenu";
import { BookingError } from "@/components/BookingError";
import { RelatedServices } from "@/components/RelatedServices";
import { JsonLd, faqSchema, orgId } from "@/lib/seo";
import { IV, IV_DRIPS, IV_FAQ, IV_PRICE_NOTES } from "@/lib/ivtherapy";
import { abs } from "@/lib/site";
import { ivPrice } from "@/lib/ivtherapy";
import { hlabel } from "@/lib/cabotime";

export const metadata: Metadata = {
  title: { absolute: "IV Therapy Cabo San Lucas at Your Hotel | From $159" },
  description: "Mobile IV therapy at your hotel, villa or home in Cabo San Lucas, San José del Cabo and the Corridor: IV $159, Multivitamin $189, NAD+ $279 (USD, taxes included). In clinic from $129.",
  alternates: { canonical: "/iv-therapy" },
  openGraph: { url: "/iv-therapy", images: [IV_DRIPS[0].image] },
};

const BENEFITS = [
  ["Medical assessment first", "Our team reviews your health history and rules out contraindications before any drip."],
  ["Licensed professionals", "Administered by a licensed nurse who monitors you during the session."],
  ["At your hotel or villa", "We come to you across Cabo San Lucas, San José del Cabo and the Corridor, by appointment."],
  ["Clear pricing", "At your hotel or villa: IV therapy $159, Multivitamin $189, NAD+ $279. USD, taxes included. You pay by card when you book; if we cannot attend you, we refund 100%."],
];
const STEPS = [
  ["Consult", "Short assessment with our medical team by phone or in person. We review your health history and rule out contraindications."],
  ["Drip", "A licensed nurse administers your IV at your hotel, villa or home, or in clinic. We confirm the time with you."],
  ["Recover", "Your nurse monitors you during the drip and gives you aftercare guidance. Effects vary from person to person."],
];
/** Coverage at the client's location (owner data). Anchors are linked from the hotel-doctor and area pages. */
const ZONES = [
  { id: "cabo-san-lucas", name: "Cabo San Lucas", d: "Marina, Pedregal, Médano Beach and the hotels and villas around town." },
  { id: "san-jose-del-cabo", name: "San José del Cabo", d: "The Hotel Zone, the Historic District and homes and villas in town." },
  { id: "tourist-corridor", name: "Tourist Corridor", d: "Resorts, villas and gated communities between both towns." },
];
const RESORT_STEPS = [
  ["At a hotel or resort", "Send us the resort name and your preferred time. Your concierge can confirm how a visiting nurse should enter."],
  ["At a villa or home", "Share the location pin and gate instructions, and who will meet the nurse at the gate."],
  ["Assessment and access", "Before the drip, our medical team reviews your health history. We confirm availability, access and the exact time with you; if we cannot attend you, we refund 100%."],
];
const ref = IV_DRIPS.find((d) => d.id === "hydration-boost") ?? IV_DRIPS[0];
const FACTS: [string, string][] = [
  ["Price", `From $${ivPrice(ref, "mobile")} at your hotel · $${ivPrice(ref, "clinic")} in clinic (USD, taxes incl.)`],
  ["Where", "Cabo San Lucas · San José del Cabo · Tourist Corridor"],
  ["When", `Start times ${hlabel(IV.hours[0])} – ${hlabel(IV.hours[IV.hours.length - 1])}, Los Cabos time, by appointment`],
  ["Book", "Pick a drip → where → time → pay by card (or request in clinic)"],
];

export default function IvTherapy() {
  const wa = `https://wa.me/${IV.whatsapp}`;
  return (
    <>
      <JsonLd data={[
        faqSchema(IV_FAQ),
        {
          "@context": "https://schema.org", "@type": "Service", name: "Mobile IV therapy in Los Cabos", serviceType: "IV therapy",
          provider: { "@id": orgId }, areaServed: ["Cabo San Lucas", "San José del Cabo", "Los Cabos"], url: abs("/iv-therapy"),
          hasOfferCatalog: { "@type": "OfferCatalog", name: "IV drip menu", itemListElement: IV_DRIPS.map((d) => ({ "@type": "Offer", price: d.priceUsd.toFixed(2), priceCurrency: "USD", itemOffered: { "@type": "Service", name: `${d.name} IV drip`, description: `${d.tagline} Includes: ${d.includes}.` } })) },
        },
      ]} />

      <section className="bg-surface">
        <div className="mx-auto max-w-4xl px-4 py-12 md:py-16">
          <Breadcrumbs items={[{ name: "IV therapy", href: "/iv-therapy" }]} />
          <h1 className="mt-5 text-4xl font-bold leading-[1.1] tracking-tight md:text-5xl">Mobile IV therapy at your hotel in Cabo San Lucas &amp; San José del Cabo</h1>
          <p className="mt-4 max-w-2xl text-lg text-slate-600">IV therapy administered by licensed Mexican medical professionals at your hotel, villa or home, or in clinic.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href="#drips" className="btn btn-primary">Choose your drip &amp; book</a>
            <a href={wa} target="_blank" rel="noopener" className="btn btn-outline">WhatsApp {IV.phoneDisplay}</a>
          </div>
          <dl className="mt-5 grid gap-2 text-sm sm:grid-cols-2">
            {FACTS.map(([t, d]) => <div key={t} className="flex gap-2 rounded-lg bg-white px-3 py-2 shadow-sm"><dt className="w-14 shrink-0 font-semibold text-brand">{t}</dt><dd className="text-slate-700">{d}</dd></div>)}
          </dl>
        </div>
      </section>

      <section className="section" aria-labelledby="why">
        <h2 id="why" className="h2">Why IV therapy</h2>
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map(([t, d]) => <li key={t} className="rounded-xl border border-line p-5"><h3 className="font-semibold">{t}</h3><p className="mt-2 text-sm text-slate-600">{d}</p></li>)}
        </ul>
      </section>

      <section id="drips" className="scroll-mt-20 bg-surface" aria-labelledby="menu">
        <div className="section">
          <BookingError />
          <h2 id="menu" className="h2">Our IV drip menu</h2>
          <p className="mt-3 max-w-2xl text-slate-600">At your hotel or villa: $159 per IV therapy, Multivitamin (Myers) $189, NAD+ $279. Prices in USD, taxes included. {IV_PRICE_NOTES.inClinic} {IV_PRICE_NOTES.groups} Pick a drip and a time, then pay by card to book (optional tip). If we cannot attend you, we refund 100%.</p>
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
        <p className="mt-4 text-sm text-slate-600">East Cape and other areas: by arrangement, <a href={wa} target="_blank" rel="noopener" className="font-semibold text-brand">ask on WhatsApp</a>.</p>
        <p lang="es" className="mt-4 rounded-xl bg-surface p-4 text-sm text-slate-700"><strong>¿Vives en Los Cabos?</strong> Sueroterapia a domicilio en Cabo San Lucas, San José del Cabo y el Corredor, o en clínica. Elige tu suero arriba o escríbenos por <a href={wa} target="_blank" rel="noopener" className="font-semibold text-brand">WhatsApp</a>.</p>
      </section>

      <section className="mx-auto max-w-3xl px-4 pb-4" aria-labelledby="safety">
        <h2 id="safety" className="h2">Medical-grade, Mexican-licensed, Cabo-trusted</h2>
        <div className="prose-cmc mt-5">
          <p><strong>All IV therapy services are administered by licensed Mexican medical professionals working within Mexican health regulations.</strong> Each protocol is reviewed by our medical team, formulas use pharmaceutical-grade compounds from licensed Mexican distributors, and equipment is single-use sterile.</p>
          <p>A medical consultation is <strong>required</strong> before your first treatment. We screen for contraindications including pregnancy and breastfeeding, advanced chronic kidney disease, decompensated heart failure, known allergies to IV components, hemochromatosis (for iron-containing formulas) and G6PD deficiency (for high-dose vitamin C).</p>
          <p>This service is not a substitute for medical care. If you have an active medical condition, consult your primary healthcare provider before booking. Not for emergencies — call 911.</p>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-12" aria-labelledby="faq">
        <h2 id="faq" className="h2 text-center">IV therapy questions, answered</h2>
        <div className="mt-8 divide-y divide-slate-200 rounded-xl border border-line">
          {IV_FAQ.map((f) => (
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
