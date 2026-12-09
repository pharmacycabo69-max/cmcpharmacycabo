import type { Metadata } from "next";
import Link from "next/link";
import { GuidePage } from "@/components/GuidePage";
import { deliveryAreas, hotelName } from "@/lib/content";
import { SITE } from "@/lib/site";
import { MEDICAL_PRICES } from "@/lib/team";

/**
 * San José del Cabo pharmacy delivery. Keeps the imported URL (the best-placed San José page in Search Console,
 * Nov–Dec 2026) and replaces its imported copy, which promised tracking, SMS updates and room delivery.
 * No store in San José del Cabo is claimed: CMC delivers there from the RMC Pharmacy network.
 */
const PATH = "/pharmacy-delivery-san-jose-del-cabo-2";
const DESCRIPTION = `Medicine delivered to hotels, resorts, villas and homes in San José del Cabo, 8 am–11:30 pm. A pharmacist confirms stock, total and time before you pay. Free from $${SITE.freeDeliveryFrom}.`;

export const metadata: Metadata = {
  title: { absolute: "Pharmacy Delivery in San José del Cabo: Hotels & Villas" },
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { url: PATH, images: ["/opengraph-image"] },
};

/** Hotel pages in San José del Cabo and Puerto Los Cabos (the Corridor ones are on /delivery-areas). */
const SJD = /barcelo-gran-faro|cabo-azul|hyatt-ziva|secrets-puerto/;

const FAQ = [
  { q: "Do you have a pharmacy in San José del Cabo?", a: `No. We don't have a store in San José del Cabo. ${SITE.name} is the delivery service of the ${SITE.parent} network and brings orders to hotels, villas and homes in San José del Cabo every day from 8 am to 11:30 pm.` },
  { q: "How long does delivery take in San José del Cabo?", a: "It depends on where you are staying and the time of day. We confirm the estimated delivery time when you order, before you pay." },
  { q: "Is delivery free?", a: `Delivery is free on orders of $${SITE.freeDeliveryFrom} or more. For smaller orders we tell you the delivery fee together with the total before we go.` },
  { q: "Can you bring the order to my room?", a: "It depends on the property. Many resorts ask us to meet you in the lobby, at the front desk or at the entrance. We agree the hand-over point with you before we go." },
  { q: "Can I order prescription medicine?", a: `Some medicines need a Mexican prescription. Our pharmacist tells you when you order. If you need one, an English-speaking doctor can see you by video ($${MEDICAL_PRICES.video}) or at your hotel or villa ($${MEDICAL_PRICES.hotel}).` },
];

export default function SanJosePharmacyDelivery() {
  const hotels = deliveryAreas().filter((p) => SJD.test(p.slug)).map((p) => ({ slug: p.slug, name: hotelName(p.title) }));
  const wa = `${SITE.whatsapp}?text=${encodeURIComponent("Hi! I need a pharmacy delivery in San José del Cabo.")}`;
  return (
    <GuidePage
      path={PATH}
      crumbs={[{ name: "Delivery areas", href: "/delivery-areas" }, { name: "San José del Cabo", href: PATH }]}
      eyebrow="San José del Cabo · Pharmacy delivery"
      h1="Pharmacy delivery in San José del Cabo"
      description={DESCRIPTION}
      updated="2026-12-08"
      intro={<p>Staying in San José del Cabo? Send us your hotel or villa and what you need. A pharmacist confirms availability, prescription requirements, the total and the estimated delivery time before you pay. Deliveries run every day from 8 am to 11:30 pm, free on orders of ${SITE.freeDeliveryFrom} or more.</p>}
      actions={[
        { href: "/shop", label: "Choose products & send a request", primary: true },
        { href: wa, label: "Order on WhatsApp", external: true },
      ]}
      sections={[
        { id: "where", h: "Where we deliver in San José del Cabo", body: (
          <>
            <p>The beachfront hotel zone, the historic center, Puerto Los Cabos, residential areas and villas, and the resorts along the Tourist Corridor. We don&apos;t have a store in San José del Cabo: {SITE.name} is the delivery service of the {SITE.parent} network.</p>
            {hotels.length > 0 && (
              <ul>{hotels.map((h) => <li key={h.slug}><Link href={`/${h.slug}`}>Delivery to {h.name}</Link></li>)}</ul>
            )}
            <p>Not listed? Search for your hotel on <Link href="/delivery-areas#find">delivery areas</Link> or send us its name.</p>
          </>
        ) },
        { id: "handover", h: "Where you receive your order", body: (
          <>
            <p>Depending on the resort&apos;s access policy, we may meet you in the lobby, at the front desk or at the property entrance. For a villa or a home, share the location pin and gate instructions. We agree the hand-over point with you before we go.</p>
            <p>Resort with restricted access? See <Link href="/pharmacy-delivery-to-your-resort-cabo">how to get medicine delivered to your resort</Link>.</p>
          </>
        ) },
        { id: "hours", h: "Hours, price and payment", body: (
          <ul>
            <li>Deliveries every day from 8:00 am to 11:30 pm. You can send a request at any time; requests sent after hours are answered from 8:00 am.</li>
            <li>Free delivery on orders of ${SITE.freeDeliveryFrom} or more; for smaller orders we confirm the fee with your total.</li>
            <li>Nothing is charged when you send a request. We tell you how to pay once the pharmacist has confirmed your order.</li>
          </ul>
        ) },
        { id: "doctor-iv", h: "Doctor and IV therapy in San José del Cabo", body: (
          <p>We also arrange <Link href="/hotel-doctor-cabo#coverage">doctor house calls</Link> (${MEDICAL_PRICES.hotel} USD, taxes included) and <Link href="/iv-therapy#coverage">mobile IV therapy</Link> at hotels and villas in San José del Cabo, by appointment. Step by step: <Link href="/how-to-book-a-doctor-at-your-hotel-san-jose-del-cabo">how to book a doctor at your hotel or villa</Link>.</p>
        ) },
      ]}
      faq={FAQ}
      note={<>{SITE.name} is an independent service; hotel names are used only to describe where we deliver and we are not affiliated with these properties. Not for emergencies: call 911.</>}
    />
  );
}
