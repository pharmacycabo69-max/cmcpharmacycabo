import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { HotelFinder } from "@/components/HotelFinder";
import { IconBox, IconBuilding, IconClock, IconGlobe } from "@/components/Icons";
import { PageBanner } from "@/components/PageBanner";
import { RelatedServices } from "@/components/RelatedServices";
import { deliveryAreas, hotelName } from "@/lib/content";
import { JsonLd, faqSchema } from "@/lib/seo";
import { SITE, abs } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "Pharmacy Delivery to Hotels in Cabo San Lucas & San José" },
  description:
    "Medicine delivered to hotels, resorts and villas in Cabo San Lucas, San José del Cabo and the Corridor, 8 am–11:30 pm. Free from $99. We confirm the hand-over point.",
  alternates: { canonical: "/delivery-areas" },
  openGraph: { url: "/delivery-areas", images: ["/opengraph-image"] },
};

const FAQ = [
  { q: "Do you deliver to my hotel?", a: "We deliver to hotels, resorts, villas, vacation rentals and homes in Cabo San Lucas, San José del Cabo and the Tourist Corridor. Search your hotel above or send us its name if it is not listed; we confirm delivery and the hand-over point before you pay." },
  { q: "What time do you deliver?", a: "Deliveries run every day from 8:00 am to 11:30 pm. You can send a request online or on WhatsApp at any time; requests sent after hours are answered from 8:00 am. We confirm the estimated delivery time when you order." },
  { q: "Where will I receive my order?", a: "It depends on the property's access policy. We may meet you in the lobby, at the front desk or at the property entrance. For villas, share the location pin and gate instructions. We agree the hand-over point with you before we go." },
  { q: "Do I pay when I send the request?", a: "No. A pharmacist first confirms availability, prescription requirements, the total and the estimated delivery time. Then we tell you how to pay." },
  { q: "How much does delivery cost?", a: `Delivery is free on orders of $${SITE.freeDeliveryFrom} or more. For smaller orders we confirm the delivery fee with your total before we go.` },
  { q: "Can you leave my order at the front desk?", a: "Only if the property accepts deliveries for guests. Some hotels ask us to hand orders to the front desk or concierge, others ask you to meet us at the entrance. We coordinate it with you." },
  { q: "Are you affiliated with the hotels?", a: `No. ${SITE.name} is an independent pharmacy delivery service. Hotel names are used only to describe where we deliver.` },
];

const STEPS = [
  ["Tell us your hotel", "Send your hotel name and what you need, online or by WhatsApp. For a villa, add the location pin and gate instructions."],
  ["A pharmacist confirms", "Availability, prescription requirements, the total and the estimated delivery time, before you pay."],
  ["We deliver", "Every day 8 am – 11:30 pm, at the hand-over point the property allows: lobby, front desk or entrance."],
];

export default function DeliveryAreas() {
  const hotels = deliveryAreas().map((p) => ({ slug: p.slug, name: hotelName(p.title) })).sort((a, b) => a.name.localeCompare(b.name));
  const list = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Hotels and resorts with a delivery page",
    itemListElement: hotels.map((h, i) => ({ "@type": "ListItem", position: i + 1, name: h.name, url: abs(`/${h.slug}`) })),
  };
  return (
    <>
      <JsonLd data={[list, faqSchema(FAQ)]} />
      <PageBanner />
      <div className="mx-auto max-w-5xl px-4 py-10">
        <Breadcrumbs items={[{ name: "Delivery areas", href: "/delivery-areas" }]} />
        <h1 className="mt-5 text-3xl font-bold tracking-tight md:text-5xl">Pharmacy delivery to hotels in Cabo San Lucas and San José del Cabo</h1>
        <p className="mt-4 max-w-2xl text-lg text-slate-600">
          Send us your hotel name and what you need. A pharmacist will confirm availability, the total and the estimated delivery time. Depending on the resort&apos;s access policy, we may meet you in the lobby, at the front desk or at the property entrance.
        </p>
        <p className="mt-3 max-w-2xl text-slate-600">Hotels, resorts, villas and homes in Cabo San Lucas, <Link href="/pharmacy-delivery-san-jose-del-cabo-2" className="font-medium text-brand">San José del Cabo</Link> and the Tourist Corridor. Deliveries every day 8 am – 11:30 pm; free on orders of ${SITE.freeDeliveryFrom} or more.</p>

        <ul className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            [IconClock, "8 am – 11:30 pm", "Every day"],
            [IconBox, `Free from $${SITE.freeDeliveryFrom}`, "Delivery on orders of $99+"],
            [IconBuilding, "Hotels & villas", "Hand-over per property rules"],
            [IconGlobe, "English", "& Spanish support"],
          ].map(([Icon, big, small]) => {
            const I = Icon as typeof IconClock;
            return (
              <li key={big as string} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand"><I className="h-5 w-5" /></span>
                <p><span className="block text-sm font-bold leading-tight">{big as string}</span><span className="block text-xs text-slate-500">{small as string}</span></p>
              </li>
            );
          })}
        </ul>

        <section className="mt-12" aria-labelledby="find">
          <h2 id="find" className="text-2xl font-bold tracking-tight">Find your hotel</h2>
          <p className="mb-4 mt-1 text-slate-600">Search your hotel to see its delivery page. <strong>Not listed?</strong> Send us the name and we confirm whether we can deliver and where to meet you.</p>
          <HotelFinder hotels={hotels} whatsapp={SITE.whatsapp} />
        </section>

        <section className="mt-14" aria-labelledby="how">
          <h2 id="how" className="text-2xl font-bold tracking-tight">How hotel delivery works</h2>
          <ol className="mt-5 grid gap-4 sm:grid-cols-3">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="rounded-2xl bg-brand-soft p-5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-sm font-bold text-brand shadow-sm">{i + 1}</span>
                <p className="mt-3 font-semibold">{t}</p>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{d}</p>
              </li>
            ))}
          </ol>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/shop" className="btn btn-primary">Choose products &amp; send a request</Link>
            <a href={`${SITE.whatsapp}?text=${encodeURIComponent("Hi! I need a pharmacy delivery to my hotel in Cabo.")}`} target="_blank" rel="noopener" className="btn btn-outline">Order on WhatsApp</a>
            <a href={SITE.tel} className="btn btn-outline">Call {SITE.phone}</a>
            <Link href="/price-list" className="btn btn-outline">See prices</Link>
          </div>
          <p className="mt-4 text-sm text-slate-600">Resort with restricted access? Read <Link href="/pharmacy-delivery-to-your-resort-cabo" className="font-medium text-brand">how to get medicine delivered to your resort in Cabo</Link>.</p>
        </section>

        <section className="mt-14" aria-labelledby="faq-h">
          <h2 id="faq-h" className="text-2xl font-bold tracking-tight">Hotel delivery FAQ</h2>
          <div className="mt-4 divide-y divide-slate-200 border-y border-line">
            {FAQ.map((f) => (
              <details key={f.q} className="group py-4">
                <summary className="flex cursor-pointer items-center justify-between gap-4 font-medium">{f.q}<span aria-hidden className="text-brand transition group-open:rotate-45">+</span></summary>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <RelatedServices current="/delivery-areas" />
        <p className="mt-10 text-xs leading-relaxed text-slate-500">Hotel names are used only to describe where we deliver; {SITE.name} is an independent service and is not affiliated with these properties.</p>
      </div>
    </>
  );
}
