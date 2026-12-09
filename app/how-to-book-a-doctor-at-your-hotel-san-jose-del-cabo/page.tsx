import type { Metadata } from "next";
import Link from "next/link";
import { GuidePage } from "@/components/GuidePage";
import { SITE } from "@/lib/site";
import { MEDICAL_PRICES } from "@/lib/team";

/**
 * Guide: booking a doctor at a hotel or villa in San José del Cabo (also valid for Cabo San Lucas and the Corridor).
 * Prices from lib/team (owner-confirmed). No immediate availability, no named visiting doctor, no insurance promise.
 */
const PATH = "/how-to-book-a-doctor-at-your-hotel-san-jose-del-cabo";
const DESCRIPTION = `How to book an English-speaking doctor at your hotel or villa in San José del Cabo: what to send, access, the $${MEDICAL_PRICES.hotel} price and what to do if the doctor can't enter.`;

export const metadata: Metadata = {
  title: { absolute: "Book a Doctor at Your Hotel or Villa in San José del Cabo" },
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { url: PATH, type: "article", images: ["/opengraph-image"] },
};

const FAQ = [
  { q: "How much is a doctor visit at my hotel in San José del Cabo?", a: `$${MEDICAL_PRICES.hotel} USD per visit at your hotel, villa or home, taxes included. We confirm the time and the total in writing before the visit.` },
  { q: "Can the doctor come right now?", a: "Visits are by appointment. We confirm the doctor's availability and the time when you contact us. For an emergency, call 911." },
  { q: "What if the hotel won't let the doctor in?", a: `Tell us when you book. If reception needs the doctor's name, we give it to you when we confirm. If the property does not allow medical visitors, we can see you by video ($${MEDICAL_PRICES.video}) or at the clinic ($${MEDICAL_PRICES.clinic}).` },
  { q: "Will my travel insurance pay for the visit?", a: "Coverage depends on your policy and is not guaranteed. Contact us before the visit to verify your eligibility and payment arrangements." },
];

export default function DoctorSanJoseGuide() {
  const wa = `${SITE.whatsapp}?text=${encodeURIComponent("Hi! I'd like to book a doctor visit at my hotel or villa in San José del Cabo.")}`;
  return (
    <GuidePage
      path={PATH}
      crumbs={[{ name: "Hotel doctor", href: "/hotel-doctor-cabo" }, { name: "Book a doctor in San José del Cabo", href: PATH }]}
      eyebrow="Guide · Doctor house calls"
      h1="How to book an English-speaking doctor at your hotel or villa in San José del Cabo"
      description={DESCRIPTION}
      updated="2026-12-08"
      intro={<p>Send us your hotel name or location pin and your preferred time. If reception needs the doctor&apos;s name for access, let us know. We confirm the visit time and the total (${MEDICAL_PRICES.hotel} USD, taxes included) with you before the doctor goes.</p>}
      actions={[
        { href: wa, label: "Book a hotel visit on WhatsApp", external: true, primary: true },
        { href: "/hotel-doctor-cabo", label: "See what the visit includes" },
      ]}
      sections={[
        { id: "emergency", h: "First: is it an emergency?", body: (
          <p>For chest pain, trouble breathing, severe bleeding, loss of consciousness or any emergency, call <a href="tel:911">911</a> or go to the nearest hospital. House calls are by appointment and are not an emergency service.</p>
        ) },
        { id: "send", h: "1. What to send us", body: (
          <ul>
            <li>Your hotel name, or the location pin of your villa or home.</li>
            <li>The name on the reservation and your preferred time.</li>
            <li>How many people need to be seen.</li>
            <li>A short description of what you need. Please don&apos;t send medical documents in the first message.</li>
          </ul>
        ) },
        { id: "confirm", h: "2. We confirm time and price", body: (
          <p>We confirm the doctor&apos;s availability, the time and the total in writing. A visit at your hotel, villa or home is ${MEDICAL_PRICES.hotel} USD, taxes included. If more than one person needs to be seen, we confirm the total before the visit.</p>
        ) },
        { id: "access", h: "3. Access to your hotel or villa", body: (
          <>
            <p>Hotels in the San José hotel zone and Puerto Los Cabos each have their own rules for visitors. If reception needs the doctor&apos;s name to let them in, tell us: we give it to you when we confirm the visit, so you can register it at the front desk. For villas and gated communities, share the gate instructions and who will meet the doctor.</p>
            <p>If the property does not allow medical visitors, we can see you by <Link href="/doctor-consultation">video (${MEDICAL_PRICES.video})</Link> or at the clinic (${MEDICAL_PRICES.clinic}).</p>
          </>
        ) },
        { id: "after", h: "4. After the visit", body: (
          <p>If medicine is needed, the doctor can issue a prescription valid in Mexico and our pharmacy can deliver it to your hotel every day from 8 am to 11:30 pm (see <Link href="/pharmacy-delivery-san-jose-del-cabo-2">pharmacy delivery in San José del Cabo</Link>). For travel insurance, see <Link href="/international-insurance">international insurance</Link>; coverage depends on your policy.</p>
        ) },
        { id: "areas", h: "Also in Cabo San Lucas and the Corridor", body: (
          <p>The same steps apply in downtown Cabo San Lucas and along the Tourist Corridor. See <Link href="/hotel-doctor-cabo#coverage">doctor house calls in Cabo San Lucas and San José del Cabo</Link>.</p>
        ) },
      ]}
      faq={FAQ}
      note={<>{SITE.name} is an independent service and is not affiliated with any hotel. Not for emergencies: call 911.</>}
    />
  );
}
