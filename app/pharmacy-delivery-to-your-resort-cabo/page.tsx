import type { Metadata } from "next";
import Link from "next/link";
import { GuidePage } from "@/components/GuidePage";
import { SITE } from "@/lib/site";
import { MEDICAL_PRICES } from "@/lib/team";

/** Guide: getting medicine delivered when a resort restricts outside deliveries. No hotel policies are stated as fact. */
const PATH = "/pharmacy-delivery-to-your-resort-cabo";
const DESCRIPTION = "How pharmacy delivery to a Cabo resort works: what to send, what the pharmacist confirms before you pay, and where you receive your order when the resort restricts access.";

export const metadata: Metadata = {
  title: { absolute: "Can a Pharmacy Deliver to My Resort in Cabo?" },
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { url: PATH, type: "article", images: ["/opengraph-image"] },
};

const FAQ = [
  { q: "Can a pharmacy deliver to my resort in Cabo?", a: `Yes. ${SITE.name} delivers to hotels, resorts and villas in Cabo San Lucas, San José del Cabo and the Tourist Corridor every day from 8 am to 11:30 pm. Where you receive the order depends on the resort's access policy.` },
  { q: "What if my resort doesn't let delivery drivers in?", a: "Ask the front desk or concierge how outside deliveries are handled and tell us what they say. Depending on the property, we meet you in the lobby, at the front desk or at the entrance, or hand the order to the front desk if the property accepts it." },
  { q: "Do I pay before the pharmacist confirms?", a: "No. A pharmacist first confirms availability, prescription requirements, the total and the estimated delivery time. Then we tell you how to pay." },
  { q: "Can you deliver after 11:30 pm?", a: "No. Deliveries run from 8:00 am to 11:30 pm. You can send a request at any time; requests sent after hours are answered from 8:00 am. For an emergency, call 911." },
];

export default function ResortDeliveryGuide() {
  const wa = `${SITE.whatsapp}?text=${encodeURIComponent("Hi! I'm at a resort in Cabo and need a pharmacy delivery.")}`;
  return (
    <GuidePage
      path={PATH}
      crumbs={[{ name: "Delivery areas", href: "/delivery-areas" }, { name: "Delivery to your resort", href: PATH }]}
      eyebrow="Guide · Pharmacy delivery"
      h1="Can a pharmacy deliver to my resort in Cabo?"
      description={DESCRIPTION}
      updated="2026-12-08"
      intro={<p>Yes. Send us your resort name and what you need. A pharmacist confirms availability, the total and the estimated delivery time before you pay. Depending on the resort&apos;s access policy, we meet you in the lobby, at the front desk or at the property entrance.</p>}
      actions={[
        { href: "/delivery-areas#find", label: "Find your hotel & order", primary: true },
        { href: wa, label: "Order on WhatsApp", external: true },
      ]}
      sections={[
        { id: "order", h: "1. Send your request", body: (
          <>
            <p>Add products from the <Link href="/shop">catalog</Link> and send the request, or message us on WhatsApp. Include:</p>
            <ul>
              <li>Your resort name (and the area if it has several buildings).</li>
              <li>The name on the reservation, so the front desk can identify you.</li>
              <li>What you need, or a photo of the box or prescription label.</li>
            </ul>
            <p>Please don&apos;t send card numbers or medical documents in the first message; we tell you how to share anything that is needed.</p>
          </>
        ) },
        { id: "confirm", h: "2. A pharmacist confirms before you pay", body: (
          <ul>
            <li>Whether the products are available.</li>
            <li>Whether any of them needs a Mexican prescription.</li>
            <li>The total, including the delivery fee (free on orders of ${SITE.freeDeliveryFrom} or more).</li>
            <li>The estimated delivery time, which depends on where you are and the time of day.</li>
          </ul>
        ) },
        { id: "access", h: "3. If the resort restricts access", body: (
          <>
            <p>Every property sets its own rules for outside deliveries. Before or after you order, ask the front desk or concierge how they handle deliveries for guests, and tell us what they say. Depending on the answer, we:</p>
            <ul>
              <li>meet you in the lobby or at the front desk,</li>
              <li>meet you at the property entrance or security gate, or</li>
              <li>hand the order to the front desk or concierge, if the property accepts it for you.</li>
            </ul>
            <p>Villas and gated communities: share the location pin, gate instructions and the name security should expect. If nobody can receive the order at the agreed time, we arrange another time within delivery hours.</p>
          </>
        ) },
        { id: "hours", h: "Delivery hours", body: (
          <p>Every day from 8:00 am to 11:30 pm. Requests sent after hours are answered from 8:00 am. We are not an emergency service: for an emergency, call 911.</p>
        ) },
        { id: "prescription", h: "If you need a prescription", body: (
          <p>Some medicines can only be sold with a Mexican prescription. If you don&apos;t have one, an English-speaking doctor can see you by video (${MEDICAL_PRICES.video}) or at your hotel or villa (${MEDICAL_PRICES.hotel}), and the doctor decides what is appropriate. See <Link href="/hotel-doctor-cabo">hotel doctor</Link>.</p>
        ) },
      ]}
      faq={FAQ}
      note={<>{SITE.name} is an independent service and is not affiliated with any hotel or resort. Hotel rules can change; the front desk has the final word on access. Areas: <Link href="/delivery-areas">delivery areas</Link> · <Link href="/pharmacy-delivery-san-jose-del-cabo-2">San José del Cabo</Link>.</>}
    />
  );
}
