import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { HeroSearch } from "@/components/HeroSearch";
import { HotelFinder } from "@/components/HotelFinder";
import { BookAnything } from "@/components/BookAnything";
import { BookDoctorButton } from "@/components/BookDoctorButton";
import { BookDripButton } from "@/components/BookDripButton";
import { ConciergeNudge } from "@/components/Concierge";
import { IconArrow, IconBuilding, IconCamera, IconCard, IconFlask, IconList, IconPhone, IconPin, IconSparkle, IconStethoscope, IconUsers, IconVideo } from "@/components/Icons";
import { PostCover } from "@/components/PostCover";
import { ProductCard } from "@/components/ProductCard";
import { RmcStoreLinks } from "@/components/RmcStores";
import { SeasonalCampaign } from "@/components/campaign/SeasonalCampaign";
import { StoreCard } from "@/components/StoreCard";
import { categoryContent } from "@/lib/category-content";
import { videoPaymentsEnabled } from "@/lib/booking";
import { deliveryAreas, hotelName, posts } from "@/lib/content";
import { dripHref } from "@/lib/ivpages";
import { dripImage } from "@/lib/ivphotos";
import { IV_DRIPS, IV_GROUP, ivPrice } from "@/lib/ivtherapy";
import { LOCATIONS } from "@/lib/locations";
import { categoryBySlug, products } from "@/lib/products";
import { JsonLd, clinicSchema, faqSchema, pharmacySchema, websiteSchema } from "@/lib/seo";
import { publicServices } from "@/lib/services";
import { RX_NOTE, SITE, abs } from "@/lib/site";
import { DOCTOR, MEDICAL_PRICES } from "@/lib/team";

export const metadata: Metadata = {
  title: { absolute: "Cabo San Lucas Pharmacy: Hotel Delivery | CMC Pharmacy Cabo" },
  description:
    "Pharmacy delivery to hotels and villas in Cabo San Lucas & San José del Cabo, 8 am–11:30 pm. English-speaking doctors and IV therapy. Free delivery from $99.",
  alternates: { canonical: "/", languages: { en: "/", es: "/es", "x-default": "/" } },
  openGraph: {
    title: "Cabo San Lucas Pharmacy: Hotel Delivery | CMC Pharmacy Cabo",
    description: "Pharmacy delivery to hotels and villas in Los Cabos, English-speaking doctors, IV therapy and lab tests.",
    url: "/",
  },
};

const STEPS = [
  { t: "Tell us what you need", d: "Add products to your request, or send a list or a photo of the box on WhatsApp, in English or Spanish." },
  { t: "A pharmacist confirms", d: "Availability, prescription requirements, total price and delivery time — before anything is charged." },
  { t: "We deliver to you", d: `To your hotel, villa or home, ${SITE.deliveryHours.label}. Free on orders of $${SITE.freeDeliveryFrom}+.` },
];

const FAQ = [
  { q: "Is there a pharmacy near me in Cabo San Lucas?", a: `Yes. The ${SITE.parent} network has ${LOCATIONS.length} pharmacies in Cabo San Lucas open every day (hours vary by store; Mercado Marina is open 24 hours), and ${SITE.name}, its delivery service, brings medicine to your hotel, villa or home from 8 am to 11:30 pm.` },
  { q: "Do you deliver to my hotel?", a: "We deliver to hotels, resorts, villas and vacation rentals in Cabo San Lucas, San José del Cabo and the Corridor. Some hotels only accept deliveries at the front desk or the entrance; we coordinate the hand-over with you." },
  { q: "Do I pay online?", a: `You can. In our online store, products that need no prescription can be paid by card; we charge the card only after we confirm they are available. You can also send a request and agree on the payment with the pharmacist. IV therapy, hotel doctor visits${videoPaymentsEnabled() ? ", video consultations" : ""} and clinic visits are paid by card when you book; if we cannot attend you, we refund 100%. ${videoPaymentsEnabled() ? "Tests are requests" : "Video consultations and tests are requests"}: nothing is charged when you send them.` },
  { q: "Do I need a prescription?", a: `${RX_NOTE.en} If you need a prescription and don't have one, our English-speaking doctors can see you by video, at the clinic or at your hotel.` },
  { q: "Do you accept travel insurance?", a: "We accept international health and travel insurance from the United States and Canada, subject to policy verification and coverage confirmation. Contact our team to verify your eligibility and payment arrangements before receiving medical services." },
  { q: "Is this an emergency service?", a: "No. In an emergency, call 911 or go to the nearest hospital." },
];

/** Lowest published mobile IV price (the booking re-reads prices server-side). */
const PRICE_FROM = Math.min(...IV_DRIPS.map((d) => d.priceUsd));
/** "Send a photo": WhatsApp with a fixed first message (no product, name or hotel in the link). */
const PHOTO_HREF = `${SITE.whatsapp}?text=${encodeURIComponent("Hi! I'd like to send a photo of a product to check availability.")}`;

/** Travelers' essentials shown on the home page (all have photo and price). */
const FEATURED_IDS = [5032, 5114, 3220, 2324, 2968, 4324, 3180, 2678];
const TRAVEL_CATS = ["sun-care", "digestive-gi-care", "pain-fever-relief", "allergy-otc", "hydration-electrolytes", "insect-repellents", "wound-care-first-aid", "cold-flu"];

export default function Home() {
  const hotels = deliveryAreas();
  const featured = FEATURED_IDS.map((id) => products.find((p) => p.id === id)).filter((p): p is NonNullable<typeof p> => !!p && !!p.img);
  const cats = TRAVEL_CATS.map((s) => ({ c: categoryBySlug(s), h: categoryContent(s)?.h1 })).filter((x) => x.c && x.c.count > 0);
  const blog = posts().slice(0, 3);
  const serviceList = {
    "@context": "https://schema.org", "@type": "ItemList", name: `${SITE.name} services`,
    itemListElement: publicServices().map((s, i) => ({ "@type": "ListItem", position: i + 1, name: s.name, url: abs(s.href) })),
  };
  return (
    <>
      <JsonLd data={[pharmacySchema(), clinicSchema(), websiteSchema(), faqSchema(FAQ), serviceList]} />

      {/* 1. Design B V3 (13 Dec): lead, search, shortcuts and the two services booked online. Title and H1 unchanged (they bring the traffic). */}
      <section className="bg-ivory">
        <div className="wrap pb-2 lg:grid lg:grid-cols-2 lg:gap-9 lg:pb-6 lg:pt-7 lg:[@media(max-height:760px)]:pb-19 lg:[@media(max-height:760px)]:pt-3.5">
          <div className="relative -mx-4 grid grid-cols-[56%_44%] items-center bg-sand lg:mx-0 lg:block lg:h-[440px] lg:[@media(max-height:760px)]:h-[404px] lg:overflow-hidden lg:rounded-[22px] lg:bg-navy">
            <div className="relative z-10 py-4 pl-4 pr-2 lg:absolute lg:inset-x-0 lg:bottom-0 lg:bg-navy-deep/95 lg:px-7 lg:py-6">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-brand lg:text-teal-200">Los Cabos · México</p>
              <h1 className="mt-1.5 font-display text-[clamp(1.3rem,0.9rem+2.2vw,2rem)] font-extrabold leading-[1.08] tracking-tight text-navy lg:text-white">Pharmacy delivery to your hotel in Cabo San Lucas</h1>
              <p className="mt-2 text-[12.5px] font-medium text-slate-700 lg:text-sm lg:text-teal-100">Delivery daily · 8 am – 11:30 pm</p>
            </div>
            <div className="relative h-full min-h-[172px] overflow-hidden rounded-bl-[64px] lg:absolute lg:inset-0 lg:rounded-none">
              <Image src="/locations/ocean/06-counter-team.jpg" alt="Team member at the Ocean Pharmacy counter, Cabo San Lucas marina" fill priority sizes="(min-width: 1024px) 560px, 44vw" className="object-cover object-[62%_35%]" />
            </div>
          </div>

          <div className="pt-4 lg:pt-0">
            <HeroSearch area={false} className="mt-0" />
            <div className="mt-1 flex justify-between gap-1 sm:justify-start sm:gap-6">
              <a href={PHOTO_HREF} target="_blank" rel="noopener" className="flex min-h-11 items-center gap-1.5 whitespace-nowrap text-[13.5px] font-semibold text-brand max-[359px]:text-[13px]"><IconCamera className="h-[18px] w-[18px] max-[359px]:hidden" />Send a photo</a>
              <Link href="/request" className="flex min-h-11 items-center gap-1.5 whitespace-nowrap text-[13.5px] font-semibold text-brand max-[359px]:text-[13px]"><IconList className="h-[18px] w-[18px] max-[359px]:hidden" />Send a list</Link>
              <Link href="/doctor-consultation#book-video" className="flex min-h-11 items-center gap-1.5 whitespace-nowrap text-[13.5px] font-semibold text-brand max-[359px]:text-[13px]"><IconVideo className="h-[18px] w-[18px] max-[359px]:hidden" />Video · ${MEDICAL_PRICES.video}</Link>
            </div>
            <BookAnything videoPay={videoPaymentsEnabled()} className="btn btn-primary mt-1 min-h-12 w-full text-base" label={<>Request delivery or book care<IconArrow className="h-4 w-4" /></>} />
            <p className="mt-2 text-center text-[13px] text-slate-600 lg:text-left">Free delivery from ${SITE.freeDeliveryFrom} · English &amp; Spanish · <Link href="/pharmacy-delivery-cabo-san-lucas" className="font-semibold text-brand underline-offset-2 hover:underline">How hotel delivery works</Link></p>

            <ul className="mt-4 grid grid-cols-2 gap-3" aria-label="Book online">
              <li>
                <BookDoctorButton service="home-visit" from="/" videoPay={videoPaymentsEnabled()}
                  className="group relative block h-full w-full overflow-hidden lg:[@media(max-height:760px)]:flex lg:[@media(max-height:760px)]:h-[196px] rounded-[14px] border border-line bg-white text-left shadow-sm transition hover:border-brand"
                  label={<>
                    <Image src={DOCTOR.photo} alt={`${DOCTOR.name}, physician`} width={720} height={900} sizes="(min-width: 1024px) 270px, 50vw" className="aspect-[16/11] w-full object-cover object-[50%_18%] lg:aspect-[16/10] lg:[@media(max-height:760px)]:aspect-auto lg:[@media(max-height:760px)]:h-full lg:[@media(max-height:760px)]:w-[44%] lg:[@media(max-height:760px)]:shrink-0" />
                    <span className="block p-3 lg:[@media(max-height:760px)]:self-end"><span className="block font-display text-[16px] font-bold leading-tight text-navy lg:text-lg">Book a doctor</span><span className="mt-0.5 block text-[13px] text-slate-600">Hotel visit · ${MEDICAL_PRICES.hotel} USD</span></span>
                    <span aria-hidden className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white text-brand shadow"><IconArrow className="h-4 w-4 -rotate-45" /></span>
                  </>} />
              </li>
              <li>
                <Link href="/iv-therapy" className="group relative block h-full overflow-hidden lg:[@media(max-height:760px)]:flex lg:[@media(max-height:760px)]:h-[196px] rounded-[14px] border border-line bg-white shadow-sm transition hover:border-brand">
                  <Image src="/images/iv/hydration-boost.jpg" alt="CMC Pharmacy Cabo Hydration Boost IV bag" width={1254} height={1254} sizes="(min-width: 1024px) 270px, 50vw" className="aspect-[16/11] w-full object-cover object-[50%_43%] lg:[@media(max-height:760px)]:object-[10%_50%] lg:aspect-[16/10] lg:[@media(max-height:760px)]:aspect-auto lg:[@media(max-height:760px)]:h-full lg:[@media(max-height:760px)]:w-[44%] lg:[@media(max-height:760px)]:shrink-0" />
                  <span className="block p-3 lg:[@media(max-height:760px)]:self-end"><span className="block font-display text-[16px] font-bold leading-tight text-navy lg:text-lg">Book IV therapy</span><span className="mt-0.5 block text-[13px] text-slate-600">Mobile · from ${PRICE_FROM} USD</span></span>
                  <span aria-hidden className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white text-brand shadow"><IconArrow className="h-4 w-4 -rotate-45" /></span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="wrap pb-8">
          <p className="mt-2 text-[15px] leading-relaxed text-slate-700">Search our pharmacy, request hotel delivery or book a medical visit in Los Cabos.</p>
          <details className="group mt-3 rounded-[14px] border border-line bg-white">
            <summary className="flex min-h-12 cursor-pointer items-center justify-between gap-3 px-4 text-[15px] font-semibold text-navy">
              <span className="flex items-center gap-2"><IconBuilding className="h-5 w-5 text-brand" />Staying at a hotel? Find it by area</span>
              <span aria-hidden className="text-xl text-brand transition group-open:rotate-45">+</span>
            </summary>
            <div className="border-t border-line p-4"><HotelFinder whatsapp={SITE.whatsapp} limit={6} /></div>
          </details>
          <ConciergeNudge text="Tell me what you need. I’ll open it for you." />
        </div>
      </section>

      {/* 2. Mobile IV therapy strip: each card opens its drip page, "Book now" opens the booking right here */}
      <section className="wrap pb-2 pt-8" aria-labelledby="iv-strip">
        <div className="flex items-end justify-between gap-4">
          <h2 id="iv-strip" className="h2">Mobile IV therapy</h2>
          <Link href="/iv-therapy#drips" className="inline-flex min-h-11 shrink-0 items-center gap-1.5 text-sm font-semibold text-brand">See all {IV_DRIPS.length}<IconArrow className="h-4 w-4" /></Link>
        </div>
        <p className="mt-1 text-sm text-slate-600">USD per person at your hotel or villa, taxes included. Medical assessment required.</p>
        <ul className="strip -mx-4 mt-4 flex gap-3 overflow-x-auto px-4 pb-3" aria-label="IV drips">
          {IV_DRIPS.map((d) => {
            const pic = dripImage(d);
            return (
              <li key={d.id} className="flex w-[46%] min-w-[150px] shrink-0 flex-col gap-1.5 rounded-[14px] border border-line bg-white p-2.5 sm:w-[30%] lg:w-[23%]">
                <Link href={dripHref(d.id)} className="block">
                  <Image src={pic.src} alt={pic.alt} width={600} height={600} sizes="(min-width: 1024px) 270px, 46vw" className="aspect-square w-full rounded-[10px] object-cover" />
                  <span className="mt-2 block text-[14px] font-bold leading-tight text-navy">{d.short}</span>
                </Link>
                <span className="text-[13px] text-slate-600">${ivPrice(d, "mobile")} USD · Mobile</span>
                <BookDripButton id={d.id} label="Book now" className="btn btn-primary mt-auto min-h-11 w-full !px-2 text-[13px]" />
              </li>
            );
          })}
        </ul>
        <Link href="/group-iv-therapy-villa-cabo" className="row-link mt-2">
          <IconUsers className="h-5 w-5 shrink-0 text-brand" />
          <span className="flex-1">Plan group IV therapy<span className="block text-[13px] font-normal text-slate-600">{IV_GROUP.min}+ people · standard IVs ${IV_GROUP.perPerson} each · nothing charged until we confirm</span></span>
          <IconArrow className="h-4 w-4 shrink-0 text-brand" />
        </Link>
      </section>

      {/* 3. More ways we can help + the pharmacy behind the service (real relationship, five RMC stores) */}
      <section className="wrap grid gap-8 py-10 lg:grid-cols-2 lg:gap-10" aria-labelledby="more">
        <div>
          <h2 id="more" className="h2">More ways we can help</h2>
          <ul className="mt-4 grid gap-2">
            {[
              { href: "/hotel-doctor-cabo", t: "Home & hotel doctor", s: `Hotel, villa or home · $${MEDICAL_PRICES.hotel} USD`, I: IconStethoscope },
              { href: "/doctor-consultation#clinic-visit", t: "Clinic visit", s: `Cabo Walk-In Clinic, Centro · $${MEDICAL_PRICES.clinic} USD`, I: IconBuilding },
              { href: "/doctor-consultation#book-video", t: "Video consultation", s: `$${MEDICAL_PRICES.video} USD · request, no charge`, I: IconVideo },
              { href: "/lab-tests-imaging", t: "Lab tests & imaging", s: "Blood work · X-ray · ultrasound", I: IconFlask },
              { href: "/international-insurance", t: "Check insurance", s: "US & Canadian policies · subject to verification", I: IconCard },
              { href: "/aesthetic-medicine", t: "Aesthetic medicine", s: "In-person assessment first", I: IconSparkle },
            ].map(({ href, t, s, I }) => (
              <li key={href}><Link href={href} className="row-link"><I className="h-5 w-5 shrink-0 text-brand" /><span className="flex-1">{t}<span className="block text-[13px] font-normal text-slate-600">{s}</span></span><IconArrow className="h-4 w-4 shrink-0 text-brand" /></Link></li>
            ))}
          </ul>
        </div>
        <div className="rounded-[14px] bg-sand p-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand">{SITE.name}</p>
          <h2 className="mt-1 font-display text-xl font-bold text-navy">Pharmacy delivery in Los Cabos</h2>
          <Image src="/locations/ocean/03-team-service.jpg" alt="Team member serving at the Ocean Pharmacy counter, Cabo San Lucas" width={1600} height={1069} sizes="(min-width: 1024px) 520px, 100vw" className="mt-3 aspect-[16/8] w-full rounded-[14px] object-cover" />
          <p className="mt-3 text-sm leading-relaxed text-slate-700">Send a list or a photo. A pharmacist checks availability, prescription requirements, your total and estimated delivery time before payment.</p>
          <div className="mt-3 grid gap-2">
            <Link href="/locations" className="row-link"><IconPin className="h-5 w-5 shrink-0 text-brand" /><span className="flex-1">Our local network<span className="block text-[13px] font-normal text-slate-600">{LOCATIONS.length} {SITE.parent} pharmacies · hours &amp; directions</span></span><IconArrow className="h-4 w-4 shrink-0 text-brand" /></Link>
            <a href={SITE.tel} className="row-link"><IconPhone className="h-5 w-5 shrink-0 text-brand" /><span className="flex-1">Talk to our team<span className="block text-[13px] font-normal text-slate-600">{SITE.phone}</span></span><IconArrow className="h-4 w-4 shrink-0 text-brand" /></a>
          </div>
          <p className="mt-3 text-[13px] leading-relaxed text-slate-600">{SITE.name} is the delivery and online booking service of {SITE.parent}, which runs {LOCATIONS.length} walk-in pharmacies in Cabo San Lucas. Clinic visits take place at {DOCTOR.clinic}, in Centro. Not an emergency service: in an emergency, call 911.</p>
        </div>
      </section>

      {/* 4. Pharmacy: traveler categories + essentials */}
      <section className="section" aria-labelledby="pharmacy">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div><p className="eyebrow">Pharmacy</p><h2 id="pharmacy" className="h2 mt-2">What travelers usually need</h2></div>
          <Link href="/shop" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand">Browse the full catalog<IconArrow /></Link>
        </div>
        <ul className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
          {cats.map(({ c, h }) => (
            <li key={c!.slug}><Link href={`/product-category/${c!.slug}`} className="card card-hover flex h-full items-center justify-between gap-2 px-4 py-3.5 text-sm font-semibold text-navy">{(h ?? c!.name).replace(/ in Cabo$/, "")}<IconArrow className="h-4 w-4 shrink-0 text-brand" /></Link></li>
          ))}
        </ul>
        <SeasonalCampaign placement="home" className="mt-8" />
        <ul className="no-scrollbar -mx-4 mt-8 flex snap-x scroll-px-4 gap-4 overflow-x-auto px-4 pb-4">
          {featured.map((p) => <li key={p.id} className="w-48 shrink-0 snap-start sm:w-56"><ProductCard p={p} /></li>)}
        </ul>
        <p className="mt-2 text-xs text-slate-500">Prices in USD. Availability is confirmed by a pharmacist when you send your request.</p>
      </section>

      {/* 5. How it works + hotel access */}
      <section className="bg-sand" aria-labelledby="how">
        <div className="section grid gap-12 lg:grid-cols-2">
          <div>
            <p className="eyebrow">How it works</p>
            <h2 id="how" className="h2 mt-2">From your request to your door</h2>
            <ol className="mt-8 space-y-6">
              {STEPS.map((s, i) => (
                <li key={s.t} className="flex gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-navy font-display font-bold text-white">{i + 1}</span>
                  <div><h3 className="font-semibold text-navy">{s.t}</h3><p className="mt-1 text-sm leading-relaxed text-slate-700">{s.d}</p></div>
                </li>
              ))}
            </ol>
          </div>
          <div className="card p-6 md:p-8">
            <h3 className="font-display text-xl font-bold text-navy">Staying at a hotel or villa?</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">We deliver across Cabo San Lucas, <Link href="/pharmacy-delivery-san-jose-del-cabo-2" className="font-medium text-brand">San José del Cabo</Link> and the Corridor. Some resorts only accept deliveries at the front desk or the entrance: we coordinate the hand-over with you (<Link href="/pharmacy-delivery-to-your-resort-cabo" className="font-medium text-brand">how resort delivery works</Link>). We are not affiliated with the hotels listed.</p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {hotels.slice(0, 12).map((p) => (
                <li key={p.slug}><Link href={`/${p.slug}`} className="inline-block rounded-full border border-line bg-white px-3 py-1.5 text-sm text-navy transition hover:border-brand hover:text-brand">{hotelName(p.title)}</Link></li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-2"><Link href="/delivery-areas" className="btn btn-outline">Find your hotel</Link><Link href="/pharmacy-delivery-cabo-san-lucas" className="btn btn-outline">How pharmacy delivery works</Link></div>
          </div>
        </div>
      </section>

      {/* 6. Verified locations */}
      <section className="section" aria-labelledby="stores">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div><p className="eyebrow">Walk-in pharmacies</p><h2 id="stores" className="h2 mt-2">{LOCATIONS.length} pharmacies in Cabo San Lucas</h2><p className="mt-2 text-slate-600">Open every day in Centro and the Marina; hours vary by store and Mercado Marina is open 24 hours.</p></div>
          <Link href="/locations" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand">Addresses &amp; directions<IconArrow /></Link>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {LOCATIONS.slice(0, 3).map((l) => <StoreCard key={l.slug} l={l} />)}
        </div>
        <RmcStoreLinks />
      </section>

      {/* 7. Team & trust */}
      <section className="bg-surface" aria-labelledby="team">
        <div className="section grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="grid grid-cols-2 gap-4">
            <Image src={DOCTOR.photo} alt={`${DOCTOR.name}, physician at ${DOCTOR.clinic}`} width={720} height={900} sizes="(min-width: 1024px) 260px, 45vw" className="aspect-[4/5] w-full rounded-2xl object-cover" />
            <Image src="/locations/mercado-marina/02-counter-service.jpg" alt="Pharmacist serving a customer at our Mercado Marina pharmacy" width={1600} height={1069} sizes="(min-width: 1024px) 260px, 45vw" className="mt-10 aspect-[4/5] w-full rounded-2xl object-cover" />
          </div>
          <div>
            <p className="eyebrow">Who takes care of you</p>
            <h2 id="team" className="h2 mt-2">Real pharmacies, a licensed doctor, one team</h2>
            <p className="mt-4 text-slate-600">{SITE.name} is the delivery and concierge service of {SITE.parent}. Your order is prepared by our pharmacy team, and medical consultations are with {DOCTOR.name} of {DOCTOR.clinic}.</p>
            <dl className="mt-6 grid gap-4 sm:grid-cols-2">
              {[
                ["Physician", `${DOCTOR.name} · license ${DOCTOR.license} (${DOCTOR.school.replace(/ \(.*\)/, "")})`],
                ["Prescriptions", RX_NOTE.en],
                ["Pharmacies", `${LOCATIONS.length} walk-in stores you can visit in Cabo San Lucas`],
                ["Languages", "English and Spanish, by WhatsApp, phone or in person"],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl bg-white p-4 ring-1 ring-line"><dt className="text-xs font-semibold uppercase tracking-wider text-brand">{k}</dt><dd className="mt-1 text-sm text-navy">{v}</dd></div>
              ))}
            </dl>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
              <Link href="/about-us-pharmacy-delivery#team" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand">Meet the team<IconArrow /></Link>
              <Link href="/doctor-consultation" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand">Meet the doctor<IconArrow /></Link>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Hotels and concierges */}
      <section className="wrap pb-14" aria-label="Partners">
        <div className="band-dark flex flex-col gap-4 rounded-[14px] p-6 sm:flex-row sm:items-center sm:p-7">
          <IconBuilding className="h-8 w-8 shrink-0 text-teal-200" />
          <div className="flex-1"><h2 className="font-display text-xl font-bold">For hotels, villas &amp; concierges</h2><p className="mt-1 text-sm text-white/80">One contact for your guests&apos; pharmacy deliveries, doctor visits and IV therapy. We don&apos;t need any guest health details to set up the partnership.</p></div>
          <Link href="/for-concierges" className="btn shrink-0 bg-white text-navy hover:bg-teal-50">Partner with us</Link>
        </div>
      </section>

      {/* 9. FAQ */}
      <section className="mx-auto max-w-3xl px-4 pb-6" aria-labelledby="faq">
        <h2 id="faq" className="h2 text-center">Frequently asked questions</h2>
        <div className="mt-8 divide-y divide-line border-y border-line">
          {FAQ.map((f) => (
            <details key={f.q} className="group py-5">
              <summary className="flex cursor-pointer items-center justify-between gap-4 font-medium text-navy">{f.q}<span aria-hidden className="text-xl text-brand transition group-open:rotate-45">+</span></summary>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{f.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-5 text-center text-sm"><Link href="/faq" className="font-semibold text-brand">More answers →</Link></p>
      </section>

      {/* 10. Guides */}
      {blog.length > 0 && (
        <section className="section !pb-4" aria-labelledby="blog">
          <div className="flex items-end justify-between gap-4">
            <h2 id="blog" className="h2">Travel health guides</h2>
            <Link href="/blog" className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-brand">All guides<IconArrow /></Link>
          </div>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {blog.map((p) => (
              <article key={p.slug} className="card card-hover group relative overflow-hidden">
                <div className="aspect-[16/9] overflow-hidden bg-surface">
                  {p.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.image} alt="" width={640} height={360} loading="lazy" decoding="async" className="h-full w-full object-cover" />
                  ) : (
                    <PostCover slug={p.slug} className="h-full w-full" />
                  )}
                </div>
                <div className="p-5">
                  <h3 className="font-semibold leading-snug text-navy"><Link href={`/${p.slug}`} className="after:absolute after:inset-0 group-hover:text-brand">{p.title}</Link></h3>
                  <p className="mt-2 line-clamp-2 text-sm text-slate-600">{p.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
