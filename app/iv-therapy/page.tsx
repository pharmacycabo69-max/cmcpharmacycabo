import type { Metadata } from "next";
import Link from "next/link";
import { StickyBar } from "@/components/StickyBar";
import { HotelConcierge } from "@/components/HotelConcierge";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { IvMenu } from "@/components/IvMenu";
import { BookingError } from "@/components/BookingError";
import { RelatedServices } from "@/components/RelatedServices";
import { JsonLd, faqSchema, orgId } from "@/lib/seo";
import { IV, IV_BOOKING_FAQ, IV_DRIPS, IV_FAQ, IV_GROUP } from "@/lib/ivtherapy";
import { dripHref } from "@/lib/ivpages";
import { ES_IV, languages } from "@/lib/lang";
import { abs } from "@/lib/site";
import { WA, waHref } from "@/lib/whatsapp";
import { ivPrice } from "@/lib/ivtherapy";
import { hlabel } from "@/lib/cabotime";

export const metadata: Metadata = {
  title: { absolute: "IV Therapy in Cabo San Lucas | Hotel & Villa Visits | CMC" },
  description: `Mobile IV drips at your hotel or villa in Los Cabos, or in clinic. Compare ${IV_DRIPS.length} IVs and prices from $${Math.min(...IV_DRIPS.map((d) => ivPrice(d, "clinic")))} USD. Medical assessment required before treatment.`,
  alternates: { canonical: "/iv-therapy", languages: languages("/iv-therapy") },
  openGraph: { url: "/iv-therapy", title: "IV Therapy in Cabo San Lucas | Hotel & Villa Visits | CMC", images: ["/images/iv/hydration-boost.jpg"] },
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
  ["Price", "At your hotel or villa: standard IV $159, Total Wellness IV $189, NAD+ $279 USD. In clinic: $129, $154 and $279."],
  ["Groups", `${IV_GROUP.min} or more people: standard IV $${IV_GROUP.perPerson} per person at your hotel or villa, arranged on WhatsApp`],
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
          provider: { "@id": orgId }, areaServed: ["Cabo San Lucas", "San José del Cabo", "Tourist Corridor, Los Cabos"], url: abs("/iv-therapy"),
          hasOfferCatalog: { "@type": "OfferCatalog", name: "IV drip menu", itemListElement: IV_DRIPS.map((d) => ({ "@type": "Offer", price: d.priceUsd.toFixed(2), priceCurrency: "USD", url: abs(dripHref(d.id)), itemOffered: { "@type": "Service", name: `${d.name} IV drip`, url: abs(dripHref(d.id)), description: `${d.tagline} Includes: ${d.includes}.` } })) },
        },
      ]} />

      {/* Ref 03: a compact band instead of the panorama, so the catalog starts on the first screen */}
      <section className="band-dark">
        <div className="wrap py-5 md:py-9">
          <div className="hidden sm:block [&_a]:text-white/75 [&_a:hover]:text-white [&_nav]:text-white/60 [&_span]:text-white/80"><Breadcrumbs items={[{ name: "IV therapy", href: "/iv-therapy" }]} /></div>
          <h1 className="font-display text-[clamp(1.75rem,1.3rem+1.8vw,2.6rem)] font-extrabold leading-tight tracking-tight text-white sm:mt-3">IV therapy in Cabo</h1>
          <p className="mt-1 text-[15px] text-white/85 md:text-lg">Mobile IV therapy and IV drips in Cabo · Medical assessment required · <a href="#safety" className="underline underline-offset-2 hover:text-white">Who can&apos;t have an IV</a></p>
          <p className="mt-1 text-sm text-white/75">From ${ivPrice(ref, "mobile")} USD per person at your hotel or villa in Cabo San Lucas, the Corridor and San José del Cabo · <a href={wa} target="_blank" rel="noopener" className="font-semibold text-white underline underline-offset-2">Ask on WhatsApp</a></p>
        </div>
      </section>
      <StickyBar hideFor="#drips" wa={wa} waLabel="Ask on WhatsApp">
        <p className="shrink-0 text-xs leading-tight text-slate-600">From<b className="block text-lg leading-tight text-navy">${ivPrice(ref, "mobile")} USD</b></p>
        <a href="#drips" className="btn btn-primary flex-1">Choose your IV</a>
      </StickyBar>

      <section id="drips" className="scroll-mt-16 bg-ivory" aria-labelledby="menu">
        <span id="book" className="block scroll-mt-16" />
        <div className="section !pb-12 !pt-4 lg:!pt-8">
          <BookingError />
          <h2 id="menu" className="text-xl font-bold tracking-tight text-navy md:text-2xl">Which IV drips are available at my hotel?</h2>
          <p className="mt-1 text-sm text-slate-600">All nine, at hotels, villas and homes in <a href="#coverage" className="font-medium text-brand underline underline-offset-2">Cabo San Lucas, the Corridor and San José del Cabo</a>. Our medical team assesses you before any drip.</p>
          <IvMenu drips={IV_DRIPS} />
        </div>
      </section>

      <section className="section !pb-0" aria-labelledby="where-iv">
        <h2 id="where-iv" className="h2">Hotel or clinic?</h2>
        <div className="mt-6 grid gap-3 md:grid-cols-2">
          <div className="tile p-5"><h3 className="font-semibold text-navy">At your hotel, villa or home</h3><p className="mt-1 text-sm leading-relaxed text-slate-600">A licensed nurse brings everything to you. From ${ivPrice(ref, "mobile")} USD per person, taxes included. Some resorts ask visitors to register at reception: we agree access and the time with you.</p></div>
          <div className="tile p-5"><h3 className="font-semibold text-navy">In clinic in Cabo San Lucas</h3><p className="mt-1 text-sm leading-relaxed text-slate-600">You come to us, by appointment. From ${ivPrice(ref, "clinic")} USD per person, taxes included. Choose “In clinic” in the catalog to see every clinic price.</p></div>
        </div>
      </section>

      <section className="section" aria-labelledby="why">
        <h2 id="why" className="h2">IV drip at your hotel: what to expect</h2>
        <dl className="mt-6 grid gap-2 text-sm">
          {FACTS.map(([t, d]) => <div key={t} className="flex gap-2 rounded-lg border border-line bg-white px-3 py-2"><dt className="w-16 shrink-0 font-semibold text-brand">{t}</dt><dd className="text-slate-700">{d}</dd></div>)}
        </dl>
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map(([t, d]) => <li key={t} className="rounded-xl border border-line p-5"><h3 className="font-semibold">{t}</h3><p className="mt-2 text-sm text-slate-600">{d}</p></li>)}
        </ul>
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
        <p className="mt-6 text-sm text-slate-600">Read more: <Link href="/iv-therapy-at-your-resort-cabo" className="font-semibold text-brand">Can I book IV therapy at my resort?</Link> · <Link href="/mobile-iv-therapy-cost-los-cabos" className="font-semibold text-brand">How much does mobile IV therapy cost?</Link> · <Link href="/healthcare-in-los-cabos-guide" className="font-semibold text-brand">Healthcare in Los Cabos</Link> · <Link href="/group-iv-therapy-villa-cabo" className="font-semibold text-brand">Group IV at a villa</Link> · <Link href={dripHref("jet-lag-recovery")} className="font-semibold text-brand">After a long flight</Link> · <Link href={dripHref("athletic-performance")} className="font-semibold text-brand">Muscle and athletic recovery</Link> · <Link href={dripHref("beauty-glow")} className="font-semibold text-brand">Glutathione IV</Link> · <Link href={dripHref("myers-cocktail-classic")} className="font-semibold text-brand">Myers&apos; cocktail</Link></p>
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
