import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DoctorFirst } from "@/components/DoctorFirst";
import { HotelFinder } from "@/components/HotelFinder";
import { IconBox, IconBuilding, IconClock, IconGlobe } from "@/components/Icons";
import { PageBanner } from "@/components/PageBanner";
import { RelatedServices } from "@/components/RelatedServices";
import { RmcStores } from "@/components/RmcStores";
import { deliveryAreas, hotelName } from "@/lib/content";
import { hotelZone } from "@/lib/hotels";
import { JsonLd, faqSchema } from "@/lib/seo";
import { SITE, abs } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "Pharmacy Delivery to Hotels in Cabo San Lucas & San José" },
  description:
    "Medicine delivered to hotels, resorts and villas in Cabo San Lucas, San José del Cabo and the Corridor, every day 8 am–11:30 pm. Free delivery from $99.",
  alternates: { canonical: "/delivery-areas" },
  openGraph: { url: "/delivery-areas", images: ["/opengraph-image"] },
};

const FAQ = [
  { q: "Do you deliver to my hotel?", a: "Yes. We deliver to hotels, resorts, villas, vacation rentals and homes in Cabo San Lucas, San José del Cabo and the Tourist Corridor. Choose your hotel above, or type its name if it is not listed." },
  { q: "What time do you deliver?", a: "Every day from 8:00 am to 11:30 pm. You can send a request online at any time; requests received after 11:30 pm are answered and delivered from 8:00 am. We confirm the estimated delivery time when we confirm your order." },
  { q: "Do I pay when I send the request?", a: "No. Our pharmacy first confirms availability, any prescription requirement, your total and the estimated delivery time. Then we tell you how to pay before we go." },
  { q: "How much does delivery cost?", a: `Delivery is free on orders of $${SITE.freeDeliveryFrom} or more. For smaller orders we confirm the delivery fee with your total before we go.` },
  { q: "Can you deliver to my room?", a: "It depends on the property. Each hotel sets its own rules for visitors: front desk, lobby, security gate or the room. We confirm the hand-over point with you before we go." },
  { q: "Are you affiliated with the hotels?", a: `No. ${SITE.name} is an independent pharmacy delivery service. Hotel names are used only to describe where we deliver.` },
];

const STEPS = [
  ["Send your list and hotel", "Type the medicines you need, or add them from the catalog, with your hotel and phone. Nothing is charged; you get a reference."],
  ["The pharmacy confirms", "A pharmacist checks stock and whether a prescription is needed, and tells you the total and the estimated time."],
  ["You agree and pay", "We tell you how to pay once you accept the total."],
  ["We deliver", "Every day 8 am – 11:30 pm, at the hand-over point your property allows."],
];
const AREAS = [
  { id: "cabo-san-lucas", name: "Cabo San Lucas", d: "Marina, Médano Beach, Pedregal and Centro. The pharmacies of the RMC network are here, so you can also walk in." },
  { id: "san-jose-del-cabo", name: "San José del Cabo", d: "Yes, we deliver to hotels and villas in San José. We don't have a store there: a driver brings your order, and we confirm if we can deliver to your property and when before you pay.", href: "/pharmacy-delivery-san-jose-del-cabo-2" },
  { id: "tourist-corridor", name: "Tourist Corridor", d: "Resorts and gated communities between both towns. Most ask drivers to stop at the gate or the lobby, so we agree where to meet you.", href: "/pharmacy-delivery-to-your-resort-cabo" },
];

export default function DeliveryAreas() {
  const hotels = deliveryAreas().map((p) => ({ slug: p.slug, name: hotelName(p.title), zone: hotelZone(p.slug) })).sort((a, b) => a.name.localeCompare(b.name));
  const list = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Hotels and resorts we deliver to in Los Cabos",
    itemListElement: hotels.map((h, i) => ({ "@type": "ListItem", position: i + 1, name: h.name, url: abs(`/${h.slug}`) })),
  };
  return (
    <>
      <JsonLd data={[list, faqSchema(FAQ)]} />
      <div className="hidden md:block"><PageBanner /></div>
      <div className="mx-auto max-w-5xl px-4 py-10">
        <Breadcrumbs items={[{ name: "Delivery areas", href: "/delivery-areas" }]} />
        <h1 className="mt-5 text-3xl font-bold tracking-tight md:text-5xl">Pharmacy delivery to hotels in Cabo San Lucas and San José del Cabo</h1>
        <p className="mt-4 max-w-2xl text-lg text-slate-600">
          Send us your hotel name and what you need. A pharmacist will confirm availability, the total and the estimated delivery time. Depending on the resort&apos;s access policy, we may meet you in the lobby, at the front desk or at the property entrance.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/request" className="btn btn-primary !px-6 !py-3.5">Request pharmacy delivery</Link>
          <a href="#find" className="btn btn-outline !py-3.5">Find your hotel</a>
        </div>
        <p className="mt-3 max-w-2xl text-sm text-slate-600"><strong>Send your request online any time.</strong> Our pharmacy answers and delivers every day, 8 am – 11:30 pm. You pay nothing until you accept the total.</p>
        <p className="mt-3 max-w-2xl text-slate-600">Hotels, resorts, villas and homes in Cabo San Lucas, <Link href="/pharmacy-delivery-san-jose-del-cabo-2" className="font-medium text-brand">San José del Cabo</Link> and the Tourist Corridor. Deliveries every day 8 am – 11:30 pm; free on orders of ${SITE.freeDeliveryFrom} or more. Resort with restricted access? <Link href="/pharmacy-delivery-to-your-resort-cabo" className="font-medium text-brand">How resort delivery works</Link>.</p>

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

        <DoctorFirst className="mt-8" />

        <section className="mt-12" aria-labelledby="find">
          <h2 id="find" className="text-2xl font-bold tracking-tight">Find your hotel</h2>
          <p className="mb-4 mt-1 text-slate-600">Choose your area or search your hotel, then order. <strong>Not listed?</strong> Type it: we confirm whether we can deliver and where to meet you.</p>
          <HotelFinder hotels={hotels} whatsapp={SITE.whatsapp} />
        </section>

        <section className="mt-14" aria-labelledby="how">
          <h2 id="how" className="text-2xl font-bold tracking-tight">How hotel delivery works</h2>
          <ol className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="rounded-2xl bg-brand-soft p-5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-sm font-bold text-brand shadow-sm">{i + 1}</span>
                <p className="mt-3 font-semibold">{t}</p>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{d}</p>
              </li>
            ))}
          </ol>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/request" className="btn btn-primary">Request pharmacy delivery</Link>
            <a href={`${SITE.whatsapp}?text=${encodeURIComponent("Hi! I need a pharmacy delivery to my hotel in Cabo.")}`} target="_blank" rel="noopener" className="btn btn-outline">Ask on WhatsApp</a>
            <a href={SITE.tel} className="btn btn-outline">Call {SITE.phone}</a>
            <Link href="/price-list" className="btn btn-outline">See prices</Link>
          </div>
        </section>

        <section id="coverage" className="mt-14 scroll-mt-20" aria-labelledby="where">
          <h2 id="where" className="text-2xl font-bold tracking-tight">Where we deliver in Los Cabos</h2>
          <ul className="mt-5 grid gap-4 md:grid-cols-3">
            {AREAS.map((a) => (
              <li key={a.id} id={a.id} className="scroll-mt-24 rounded-2xl border border-line bg-white p-5">
                <h3 className="font-semibold">Pharmacy delivery in {a.name}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{a.d}</p>
                {a.href && <p className="mt-3 text-sm font-semibold"><Link href={a.href} className="text-brand">{a.id === "tourist-corridor" ? "How resort delivery works" : `Delivery in ${a.name}`}</Link></p>}
              </li>
            ))}
          </ul>
        </section>

        <RmcStores />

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
