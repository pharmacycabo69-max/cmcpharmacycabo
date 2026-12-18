import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { IconArrow, IconChat, IconDoctor, IconPhone, IconPill, IconShield } from "@/components/Icons";
import { InsuranceNotice } from "@/components/InsuranceNotice";
import { StoreCard } from "@/components/StoreCard";
import { LOCATIONS } from "@/lib/locations";
import { JsonLd, orgId, pharmacySchema } from "@/lib/seo";
import { SITE, abs } from "@/lib/site";
import { DOCTOR, MEDICAL_PRICES } from "@/lib/team";

/**
 * About us (brief 18 Dec 2026, §2). Same URL as before; replaces the migrated WordPress copy (0 K+ counters,
 * "Description:" labels, 24/7 claims, 10 pm hours) with facts already approved elsewhere on the site: delivery hours
 * from SITE, stores from /locations, the doctor from lib/team. No reviews, ratings, counters or partnerships.
 * No Spanish version yet, so no hreflang.
 */
const PATH = "/about-us-pharmacy-delivery";
const TITLE = "About CMC Pharmacy Cabo | Our Team & RMC Pharmacy Network";
const DESCRIPTION = "Meet the team behind pharmacy delivery and medical bookings in Los Cabos. Find an RMC pharmacy, request hotel delivery or book a doctor visit.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { url: PATH, title: TITLE, description: DESCRIPTION, images: ["/opengraph-image"] },
};

const HERO = LOCATIONS.find((l) => l.slug === "plaza-gali")!.photos.find((p) => p.src.endsWith("05-counter-team.jpg"))!;

const WHO: { name: string; role: string; body: string; href: string; cta: string; Icon: typeof IconPill }[] = [
  {
    name: SITE.name,
    role: "Requests & coordination",
    body: "We take your request, confirm where you are staying and coordinate the next steps with you.",
    href: "/pharmacy-delivery-cabo-san-lucas",
    cta: "Request pharmacy delivery",
    Icon: IconChat,
  },
  {
    name: SITE.parent,
    role: "Pharmacy team",
    body: `Our pharmacy team checks availability, prescription requirements and the total cost before you decide. Prefer to visit in person? See our ${LOCATIONS.length} locations in Cabo San Lucas.`,
    href: "/locations",
    cta: "Find a pharmacy",
    Icon: IconPill,
  },
  {
    name: `PharmacyDoctors & ${DOCTOR.clinic}`,
    role: "Medical team",
    body: `Book a home or hotel visit with our medical team, or choose an in-person appointment at ${DOCTOR.clinic} in Centro. We confirm your appointment and any property access requirements.`,
    href: "/hotel-doctor-cabo",
    cta: "Book a doctor visit",
    Icon: IconDoctor,
  },
];

const STEPS = [
  ["Tell us what you need", "Send your list, a photo of the box or your prescription, and select your hotel, villa or rental."],
  ["We confirm before you pay", "A pharmacist confirms availability, prescription requirements, the total and the timing. Nothing is charged until you agree."],
  ["Hand-off where your property allows", "Depending on the property, we arrange the hand-off at reception, the entrance or another agreed meeting point."],
];

const schema = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  "@id": `${abs(PATH)}#webpage`,
  url: abs(PATH),
  name: TITLE,
  description: DESCRIPTION,
  inLanguage: "en",
  isPartOf: { "@id": `${SITE.url}/#website` },
  mainEntity: { "@id": orgId },
  primaryImageOfPage: abs(HERO.src),
};

export default function AboutUs() {
  return (
    <>
      <JsonLd data={[schema, pharmacySchema()]} />
      {/* Hero: text first on phones, the real store photo on the right on desktop */}
      <section className="bg-surface">
        <div className="wrap grid items-center gap-8 py-8 md:grid-cols-[1.1fr_0.9fr] md:py-12">
          <div>
            <Breadcrumbs items={[{ name: "About us", href: PATH }]} />
            <h1 className="mt-4 font-display text-[clamp(2rem,1.5rem+2vw,3rem)] font-extrabold leading-tight tracking-tight text-navy">About CMC Pharmacy Cabo</h1>
            <p className="mt-4 max-w-xl text-lg text-slate-700">Staying in Los Cabos? Our English- and Spanish-speaking team helps you request pharmacy delivery or arrange a medical visit at your hotel, villa or vacation rental.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/pharmacy-delivery-cabo-san-lucas" className="btn btn-primary min-h-12">Request pharmacy delivery<IconArrow /></Link>
              <Link href="/locations" className="btn min-h-12 border border-line bg-white text-navy hover:border-brand">Find a pharmacy</Link>
            </div>
            <p className="mt-4 text-sm text-slate-600">Delivery {SITE.deliveryHours.label} · <Link href="/locations" className="font-semibold text-brand underline underline-offset-2">Store hours</Link></p>
          </div>
          <figure>
            <Image src={HERO.src} alt={HERO.alt} width={HERO.width} height={HERO.height} priority sizes="(min-width: 768px) 45vw, 100vw" className="aspect-[4/3] w-full rounded-2xl object-cover" />
            <figcaption className="mt-2 text-xs text-slate-500">RMC Pharmacy, Plaza Gali · Cabo San Lucas</figcaption>
          </figure>
        </div>
      </section>

      <section className="section !pb-10" aria-labelledby="who">
        <h2 id="who" className="h2">Who handles your request?</h2>
        <ul className="mt-6 grid gap-4 md:grid-cols-3">
          {WHO.map(({ name, role, body, href, cta, Icon }) => (
            <li key={name} className="card flex flex-col p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-soft text-brand"><Icon className="h-5 w-5" /></span>
              <h3 className="mt-3 font-display text-lg font-bold text-navy">{name}</h3>
              <p className="text-xs font-semibold uppercase tracking-wider text-brand">{role}</p>
              <p className="mt-2 flex-1 text-sm text-slate-600">{body}</p>
              <Link href={href} className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand">{cta}<IconArrow /></Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-surface" aria-labelledby="how">
        <div className="section !py-12">
          <h2 id="how" className="h2">How hotel delivery works</h2>
          <p className="mt-3 max-w-2xl text-slate-600">Tell us what you need and select your hotel. We confirm availability, price and timing. Depending on the property, we arrange a handoff at reception, the entrance or another agreed meeting point.</p>
          <ol className="mt-6 grid gap-4 md:grid-cols-3">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="rounded-xl bg-white p-5 ring-1 ring-line">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-navy text-sm font-bold text-white">{i + 1}</span>
                <h3 className="mt-3 font-semibold text-navy">{t}</h3>
                <p className="mt-1 text-sm text-slate-600">{d}</p>
              </li>
            ))}
          </ol>
          <p className="mt-5 text-sm text-slate-600">Free delivery from ${SITE.freeDeliveryFrom} USD; smaller orders get the fee with the total. <Link href="/delivery-areas" className="font-semibold text-brand underline underline-offset-2">Find your hotel or area</Link></p>
        </div>
      </section>

      <section className="section !py-12" aria-labelledby="team">
        <h2 id="team" className="h2">Meet the team</h2>
        <div className="mt-6 grid items-center gap-6 rounded-2xl border border-line bg-white p-5 sm:grid-cols-[180px_1fr] sm:p-6">
          <Image src={DOCTOR.photo} alt={`${DOCTOR.name}, physician at ${DOCTOR.clinic}`} width={720} height={900} sizes="180px" className="aspect-[4/5] w-40 rounded-xl object-cover sm:w-full" />
          <div>
            <h3 className="font-display text-xl font-bold text-navy">{DOCTOR.name}</h3>
            <p className="text-sm font-semibold text-brand">Physician and Surgeon · {DOCTOR.clinic}</p>
            <p className="mt-2 text-sm text-slate-600">Sees patients at {DOCTOR.clinic} in Centro and on home and hotel visits booked through us. Languages: {DOCTOR.languages.join(" and ")}. We tell you which doctor will see you when we confirm your time.</p>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
              <Link href="/doctor-consultation#doctor" className="inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-2">Training and license</Link>
              <Link href="/hotel-doctor-cabo" className="inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-2">Home &amp; hotel visit · ${MEDICAL_PRICES.hotel} USD</Link>
            </div>
          </div>
        </div>
        <p className="mt-4 flex items-start gap-2 text-sm text-slate-600"><IconShield className="mt-0.5 h-4 w-4 shrink-0 text-brand" />Pharmacy orders are prepared and confirmed by the pharmacy team of the store that supplies them; medical care is provided by the medical team.</p>
      </section>

      <section className="bg-surface" aria-labelledby="stores">
        <div className="section !py-12">
          <h2 id="stores" className="h2">Find an RMC pharmacy in Cabo San Lucas</h2>
          <p className="mt-3 max-w-2xl text-slate-600">The {SITE.parent} network has {LOCATIONS.length} walk-in pharmacies in Centro and the Marina. Hours vary by store; each page has its address, hours and map.</p>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {LOCATIONS.map((l) => <StoreCard key={l.slug} l={l} />)}
          </div>
        </div>
      </section>

      <section className="section !py-12" aria-labelledby="help">
        <div className="band-dark rounded-[18px] p-6 sm:p-8">
          <h2 id="help" className="font-display text-2xl font-bold">Need help choosing? Talk to our team.</h2>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href={SITE.tel} className="btn min-h-12 bg-white text-navy hover:bg-teal-50"><IconPhone className="h-4 w-4" />Call {SITE.phone}</a>
            <a href={SITE.whatsapp} target="_blank" rel="noopener" className="btn min-h-12 bg-[#25d366] text-navy-deep hover:brightness-105"><IconChat className="h-4 w-4" />WhatsApp</a>
          </div>
          <ul className="mt-6 grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["/hotel-doctor-cabo", "Home & hotel doctor"],
              ["/iv-therapy", "Mobile IV therapy"],
              ["/doctor-consultation#book-clinic-visit", "Clinic appointment"],
              ["/contact-us", "Contact & hours"],
            ].map(([href, label]) => (
              <li key={href}><Link href={href} className="flex min-h-11 items-center justify-between rounded-xl bg-white/10 px-4 font-semibold hover:bg-white/15">{label}<IconArrow /></Link></li>
            ))}
          </ul>
        </div>
        <div className="mt-8"><InsuranceNotice /></div>
      </section>
    </>
  );
}
