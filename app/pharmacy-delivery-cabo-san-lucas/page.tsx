import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { HeroSearch } from "@/components/HeroSearch";
import { HotelFinder } from "@/components/HotelFinder";
import { IconArrow, IconPill } from "@/components/Icons";
import { ProductCard } from "@/components/ProductCard";
import { PromoBanner } from "@/components/PromoBanner";
import { SeasonalCampaign } from "@/components/campaign/SeasonalCampaign";
import { StoreCard } from "@/components/StoreCard";
import { StickyBar } from "@/components/StickyBar";
import { categoryContent } from "@/lib/category-content";
import { deliveryAreas, hotelName } from "@/lib/content";
import { hotelZone } from "@/lib/hotels";
import { EXTRA_PLACES } from "@/lib/places";
import { LOCATIONS } from "@/lib/locations";
import { categoryBySlug, products } from "@/lib/products";
import { JsonLd, faqSchema, orgId } from "@/lib/seo";
import { SITE, abs } from "@/lib/site";
import { MEDICAL_PRICES } from "@/lib/team";

/**
 * Sales landing for pharmacy delivery (owner brief V3, 11 Dec 2026). The home page stays as it is; this page answers
 * "pharmacy delivery Cabo San Lucas / San José del Cabo / hotel pharmacy delivery" with the same request flow
 * (/shop → /request): a pharmacist confirms availability, prescription and total before anything is charged.
 */
const PATH = "/pharmacy-delivery-cabo-san-lucas";
const TITLE = "Pharmacy Delivery in Cabo San Lucas | Hotels & Villas | CMC";
const DESCRIPTION = "Search for a product or send a photo. A pharmacist confirms availability, total and the meeting point at your hotel before you pay.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { title: TITLE, description: DESCRIPTION, url: PATH, images: ["/opengraph-image"] },
};

const CATS = ["pain-fever-relief", "digestive-gi-care", "allergy-otc", "cold-flu", "sun-care", "hydration-electrolytes", "insect-repellents", "wound-care-first-aid"];
/** Picture for a category tile: a product of that category, chosen by hand (categories without a product photo get an icon). */
const CAT_PIC: Record<string, number> = { "sun-care": 10303, "hydration-electrolytes": 5310, "insect-repellents": 9251, "wound-care-first-aid": 5937 };
const FEATURED_IDS = [5032, 5114, 3220, 2324, 2968, 4324, 3180, 2678];

const STEPS = [
  { t: "Tell us what you need", d: "Add products to your request, type the name of a medicine, or send a photo of the box or prescription label on WhatsApp." },
  { t: "A pharmacist confirms", d: "Availability, whether a Mexican prescription is needed, the total and the delivery time. Nothing is charged before this." },
  { t: "We deliver to you", d: `To your hotel, villa or home, ${SITE.deliveryHours.label}. Free on orders of $${SITE.freeDeliveryFrom} or more.` },
];

const FAQ = [
  { q: "Do you deliver medicine to hotels in Cabo San Lucas?", a: `Yes. ${SITE.name} delivers to hotels, resorts, villas and homes in Cabo San Lucas, the Tourist Corridor and San José del Cabo, ${SITE.deliveryHours.label}. Some resorts only accept deliveries at the front desk or the entrance; we agree the hand-over with you.` },
  { q: "Do you deliver to San José del Cabo?", a: "Yes. We don't have a store in San José del Cabo: a driver brings your order from Cabo San Lucas, and we confirm the delivery time before you pay." },
  { q: "When do I pay?", a: "After a pharmacist confirms availability, prescription requirements and the total. Then we tell you how to pay. Pharmacy orders are not charged online when you send the request." },
  { q: "How much is delivery?", a: `Delivery is free on orders of $${SITE.freeDeliveryFrom} USD or more. For smaller orders the pharmacist tells you the delivery fee with the total, before you pay.` },
  { q: "Can I order with a photo?", a: "Yes. Send a photo of the box, the label or your prescription on WhatsApp, or type the name. Please don't send card numbers or medical documents in the first message." },
  { q: "Do I need a prescription?", a: `Only for antibiotics and controlled medicines, as Mexican law requires. If you need one, an English-speaking doctor can see you by video ($${MEDICAL_PRICES.video}) or at your hotel ($${MEDICAL_PRICES.hotel}); the doctor decides what is appropriate.` },
  { q: "Do you deliver to villas and Airbnb rentals?", a: "Yes. We deliver to villas, vacation rentals, condos and homes in Pedregal, Médano, El Tezal, Cabo del Sol, Cabo Real, Palmilla, Querencia, Costa Azul, Puerto Los Cabos and the rest of our delivery area. Gated communities usually ask us to meet you at the gate." },
  { q: "Which hotels do you deliver to?", a: "Hotels and resorts in Cabo San Lucas (Médano Beach, the Marina and the Pacific side), along the Tourist Corridor and in San José del Cabo. Search your hotel on this page; if it is not listed, type it and we confirm. Hotel names only describe where we deliver: we are not affiliated with them." },
  { q: "Where does my order come from?", a: `From the ${LOCATIONS.length} pharmacies in Cabo San Lucas we work with: Ocean Pharmacy, Celeste Pharmacy and the RMC Pharmacy stores at Plaza Gali, Plaza Embarcadero and Mercado Marina. You can also walk in.` },
  { q: "Do you deliver to Todos Santos, La Paz or the East Cape?", a: "Those are outside our usual delivery area. Message us on WhatsApp first and we tell you what we can arrange; we never promise a delivery there before confirming." },
  { q: "Is this an emergency service?", a: "No. In an emergency, call 911 or go to the nearest hospital." },
];
/** Neighborhoods named in the Service schema: places we deliver to (lib/places), not affiliations. */
const AREAS_SERVED = EXTRA_PLACES.filter((p) => p.kind === "area").map((p) => p.name.replace(/ \(.*\)$/, "").replace(/ condos$/, ""));

export default function PharmacyDelivery() {
  const stores = [...LOCATIONS].sort((a, b) => Number(b.slug === "mercado-marina") - Number(a.slug === "mercado-marina"));
  const hotels = deliveryAreas().map((p) => ({ slug: p.slug, name: hotelName(p.title), zone: hotelZone(p.slug) })).sort((a, b) => a.name.localeCompare(b.name));
  const featured = FEATURED_IDS.map((id) => products.find((p) => p.id === id)).filter((p): p is NonNullable<typeof p> => !!p && !!p.img);
  const cats = CATS.map((s) => {
    const c = categoryBySlug(s);
    const pic = products.find((p) => p.id === CAT_PIC[s] && p.img);
    return c && c.count > 0 ? { slug: s, name: (categoryContent(s)?.h1 ?? c.name).replace(/ in Cabo$/, ""), img: pic?.img ?? null } : null;
  }).filter((x): x is NonNullable<typeof x> => !!x);
  const wa = `${SITE.whatsapp}?text=${encodeURIComponent("Hi! I'd like a pharmacy delivery to my hotel. Here is what I need:")}`;
  const service = {
    "@context": "https://schema.org", "@type": "Service", name: "Pharmacy delivery in Cabo San Lucas & San José del Cabo",
    serviceType: "Pharmacy delivery", url: abs(PATH), provider: { "@id": orgId },
    areaServed: [...["Cabo San Lucas", "San José del Cabo"].map((name) => ({ "@type": "City", name })), ...["Tourist Corridor, Los Cabos", ...AREAS_SERVED].map((name) => ({ "@type": "Place", name }))],
    audience: { "@type": "Audience", audienceType: "Travelers staying in hotels, resorts, villas and vacation rentals" },
    availableLanguage: ["English", "Spanish"],
    offers: { "@type": "Offer", name: `Free delivery on orders of $${SITE.freeDeliveryFrom} USD or more`, price: "0", priceCurrency: "USD", eligibleTransactionVolume: { "@type": "PriceSpecification", minPrice: SITE.freeDeliveryFrom, priceCurrency: "USD" } },
    brand: { "@type": "Brand", name: SITE.name, slogan: SITE.slogan.en },
    hoursAvailable: { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], opens: SITE.deliveryHours.opens, closes: SITE.deliveryHours.closes },
    description: DESCRIPTION,
  };
  return (
    <>
      <JsonLd data={[service, faqSchema(FAQ)]} />
      <section className="bg-ivory">
        <div className="mx-auto grid max-w-6xl lg:grid-cols-2">
          <div className="relative aspect-[2/1] lg:order-2 lg:aspect-auto lg:min-h-[30rem]">
            <Image src="/locations/ocean/05-sun-care-shelves.jpg" alt="Sun care shelves at our Ocean pharmacy at the Cabo San Lucas marina" fill priority sizes="(min-width: 1024px) 576px, 100vw" className="object-cover" />
          </div>
          <div className="px-4 pb-8 pt-4 lg:py-12 lg:pr-10">
            <div className="hidden lg:block"><Breadcrumbs items={[{ name: "Pharmacy delivery", href: PATH }]} /></div>
            <p className="eyebrow mt-1 lg:mt-3">{SITE.slogan.en}</p>
            <h1 className="mt-1 font-display text-[clamp(1.75rem,1.3rem+2vw,3rem)] font-extrabold leading-[1.1] tracking-tight text-navy">Pharmacy delivery to hotels and villas in Cabo San Lucas</h1>
            <p className="mt-2 flex items-center gap-2 text-[15px] font-medium text-navy"><svg viewBox="0 0 24 24" className="h-5 w-5 text-brand" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>Daily 8 am – 11:30 pm · Cabo San Lucas, the Corridor and San José del Cabo</p>
            <HeroSearch area={false} className="mt-4" />
            <div id="cover-cta" className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Link href="/shop" className="btn btn-primary min-h-12 justify-center">Browse pharmacy<IconArrow className="h-4 w-4" /></Link>
              <a href={wa} target="_blank" rel="noopener" className="btn btn-outline min-h-12 justify-center">Send a photo on WhatsApp</a>
            </div>
            <p className="mt-3 rounded-[14px] bg-brand-soft px-4 py-3 text-sm leading-snug text-navy">A pharmacist confirms availability, the total and where to meet you <strong>before you pay</strong>. Sending a request never charges your card.</p>
            <PromoBanner className="mt-3" />
            <a href="#find" className="band-dark mt-3 flex min-h-12 items-center justify-between gap-3 rounded-[14px] px-4 font-display text-[17px] font-bold">Staying at a hotel, villa or Airbnb? Find it<span aria-hidden className="text-2xl text-teal-200">↓</span></a>
            <p className="mt-3 text-sm text-slate-600"><b className="text-navy">Free delivery</b> on orders of ${SITE.freeDeliveryFrom} USD or more.</p>
          </div>
        </div>
      </section>

      <StickyBar hideFor="#cover-cta" wa={wa} waLabel="Send a photo on WhatsApp">
        <p className="min-w-0 flex-1 text-xs leading-tight min-[360px]:text-sm"><b className="block whitespace-nowrap text-navy">Free from ${SITE.freeDeliveryFrom}</b><span className="whitespace-nowrap text-slate-600">8 am–11:30 pm</span></p>
        <Link href="/shop" className="btn btn-primary !px-5">Browse pharmacy</Link>
      </StickyBar>

      <section id="find" className="scroll-mt-20 bg-surface" aria-labelledby="find-h">
        <div className="section !py-10">
          <p className="eyebrow">Hotels · Villas · Airbnb</p>
          <h2 id="find-h" className="h2 mt-1">Find your hotel, villa or Airbnb</h2>
          <p className="mt-2 max-w-2xl text-slate-600">Type it or filter by area. We remember it on this device, so your pharmacy order, IV therapy and home doctor bookings start with your stay filled in.</p>
          <div className="mt-6 rounded-[22px] border border-line bg-white p-4 shadow-sm sm:p-6">
            <HotelFinder hotels={hotels} whatsapp={SITE.whatsapp} limit={9} />
          </div>
        </div>
      </section>

      <section className="section !pt-10" aria-labelledby="cats">
        <SeasonalCampaign placement="pharmacy" className="mb-10" />
        <h2 id="cats" className="h2">What travelers usually need</h2>
        <ul className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {cats.map((c) => (
            <li key={c.slug}>
              <Link href={`/product-category/${c.slug}`} className="card card-hover group flex h-full flex-col items-start gap-2 p-3 min-[400px]:flex-row min-[400px]:items-center min-[400px]:gap-3">
                <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-surface min-[400px]:h-14 min-[400px]:w-14">
                  {c.img ? <Image src={c.img} alt="" fill sizes="56px" className="object-contain p-1 transition group-hover:scale-105" /> : <IconPill className="absolute inset-0 m-auto h-6 w-6 text-brand" />}
                </span>
                <span className="min-w-0 text-sm font-semibold leading-tight text-navy [overflow-wrap:anywhere]">{c.name}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-10 flex items-end justify-between gap-4">
          <h2 className="h2">Travel essentials</h2>
          <Link href="/shop" className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-brand">Full catalog<IconArrow /></Link>
        </div>
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
          {featured.map((p) => <li key={p.id}><ProductCard p={p} /></li>)}
        </ul>
        <p className="mt-3 text-xs text-slate-500">Prices in USD. Availability is confirmed by a pharmacist when you send your request.</p>
        <div className="mt-6 rounded-2xl border border-line bg-white p-5 md:flex md:items-center md:justify-between md:gap-6">
          <div><h3 className="font-semibold text-navy">Can&apos;t find it?</h3><p className="mt-1 text-sm text-slate-600">Send the name of the medicine or a photo of the box. The pharmacist tells you if we have it or an equivalent, and the price.</p></div>
          <a href={wa} target="_blank" rel="noopener" className="btn btn-outline mt-4 shrink-0 md:mt-0">Ask by name or photo</a>
        </div>
      </section>

      <section className="bg-sand" aria-labelledby="hotel">
        <div className="section grid gap-10 lg:grid-cols-2">
          <div>
            <h2 id="hotel" className="h2">Where will I meet the courier?</h2>
            <p className="mt-3 text-slate-700">It depends on what your hotel or community allows. When the pharmacist confirms your order, we agree one of these with you:</p>
            <ul className="mt-4 grid gap-2 sm:grid-cols-3">
              {[["Lobby", "Many resorts let you meet the courier in the lobby."], ["Reception", "Some take the bag at the front desk for you, with your name and room."], ["Gate", "Villas and gated communities: at the gate or security booth."]].map(([t, d]) => <li key={t} className="tile p-4"><b className="block text-navy">{t}</b><span className="text-sm text-slate-600">{d}</span></li>)}
            </ul>
            <p className="mt-4 text-slate-700">We deliver to hotels, resorts, villas and homes in <strong>Cabo San Lucas</strong>, along the <strong>Tourist Corridor</strong> and in <strong>San José del Cabo</strong>.</p>
            <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold"><Link href="/shop" className="text-brand underline">Pharmacy catalog</Link><Link href="/delivery-areas" className="text-brand underline">Delivery areas by zone</Link><Link href="/pharmacy-delivery-san-jose-del-cabo-2" className="text-brand underline">San José del Cabo</Link></p>
            <p className="mt-4 text-sm text-slate-600">Some resorts only accept deliveries at the front desk or the entrance: <Link href="/pharmacy-delivery-to-your-resort-cabo" className="font-semibold text-brand underline">how resort delivery works</Link>. We are not affiliated with the hotels listed.</p>
          </div>
          <div>
            <h2 className="h2">How it works</h2>
            <ol className="mt-6 space-y-5">
              {STEPS.map((s, i) => (
                <li key={s.t} className="flex gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-navy font-display font-bold text-white">{i + 1}</span>
                  <div><h3 className="font-semibold text-navy">{s.t}</h3><p className="mt-1 text-sm leading-relaxed text-slate-700">{s.d}</p></div>
                </li>
              ))}
            </ol>
            <div className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
              <p className="card p-4"><b className="block text-navy">Cabo San Lucas &amp; the Corridor</b>Delivered from our {LOCATIONS.length} pharmacies in Cabo San Lucas (<Link href="/locations" className="text-brand underline">addresses</Link>).</p>
              <p className="card p-4"><b className="block text-navy">San José del Cabo</b>No store there: a driver brings your order (<Link href="/pharmacy-delivery-san-jose-del-cabo-2" className="text-brand underline">San José delivery</Link>).</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="stores">
        <p className="eyebrow">Walk in or get it delivered</p>
        <h2 id="stores" className="h2 mt-1">Our {LOCATIONS.length} pharmacies in Cabo San Lucas</h2>
        <p className="mt-2 max-w-2xl text-slate-600">Hotel deliveries come from the pharmacies we work with in Cabo San Lucas: Ocean Pharmacy, Celeste Pharmacy and the RMC Pharmacy stores. Each one has its own hours and address.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stores.map((l) => <StoreCard key={l.slug} l={l} />)}
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-12" aria-labelledby="faq">
        <h2 id="faq" className="h2">Pharmacy delivery questions</h2>
        <dl className="mt-6 divide-y divide-line">
          {FAQ.map((f) => <div key={f.q} className="py-4"><dt className="font-semibold text-navy">{f.q}</dt><dd className="mt-1.5 text-sm leading-relaxed text-slate-700">{f.a}</dd></div>)}
        </dl>
        <p className="mt-6 text-sm text-slate-600">Need a doctor too? <Link href="/hotel-doctor-cabo" className="font-semibold text-brand underline">English-speaking doctor at your hotel</Link> · <Link href="/iv-therapy" className="font-semibold text-brand underline">Mobile IV therapy</Link></p>
      </section>
    </>
  );
}
