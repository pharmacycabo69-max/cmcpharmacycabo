import type { Metadata } from "next";
import Link from "next/link";
import { GuidePage } from "@/components/GuidePage";
import { IV_DRIPS, ivPrice } from "@/lib/ivtherapy";
import { LOCATIONS } from "@/lib/locations";
import { SITE } from "@/lib/site";
import { DOCTOR, MEDICAL_PRICES as P } from "@/lib/team";
import { WA, waHref } from "@/lib/whatsapp";

/**
 * Guide: which service to ask for, by area. Logistics only (no symptoms-to-treatment advice: clinical content needs a
 * named reviewing physician). Prices and hours come from the same sources as the booking.
 */
const PATH = "/healthcare-in-los-cabos-guide";
const drip = IV_DRIPS.find((d) => d.id === "hydration-boost")!;
const DESCRIPTION = "Pharmacy, video doctor, clinic, hotel doctor or IV nurse: what each one does in Los Cabos, what it costs, its hours and where it can reach you.";

export const metadata: Metadata = {
  title: { absolute: "Healthcare in Los Cabos: A Visitor's Guide | CMC" },
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { url: PATH, type: "article", images: ["/opengraph-image"] },
};

const FAQ = [
  { q: "Where can I get medical assistance in Cabo as a visitor?", a: `For non-urgent care you can book a doctor at your hotel ($${P.hotel}), a clinic visit in Centro, Cabo San Lucas ($${P.clinic}) or a video consultation ($${P.video}). Prices in USD, taxes included. For an emergency, call 911 or go to the nearest hospital.` },
  { q: "Is there a CMC clinic in San José del Cabo?", a: "No. The clinic we book, Cabo Walk-In Clinic, is in Centro, Cabo San Lucas. In San José del Cabo the doctor and the nurse travel to your hotel, villa or home." },
  { q: "Can one person arrange care for the whole group?", a: "Yes. One person can write to us for everyone. Tell us how many people need to be seen and where you are staying, and please leave health details out of the first message." },
];

export default function HealthcareGuide() {
  return (
    <GuidePage
      path={PATH}
      crumbs={[{ name: "Guides", href: "/blog" }, { name: "Healthcare in Los Cabos", href: PATH }]}
      eyebrow="Guide · Los Cabos"
      h1="Healthcare in Los Cabos: a visitor's guide"
      description={DESCRIPTION}
      updated="2026-12-22"
      intro={<p>If you need medicine, start with a pharmacy. If you need to be examined, see a doctor at your hotel or at a clinic. In an emergency, call <a href="tel:911" className="font-semibold text-brand underline">911</a>. This page explains what each service does, what it costs with us and where it can reach you.</p>}
      actions={[
        { href: "/doctor-consultation", label: "See doctor options", primary: true },
        { href: waHref(WA.general), label: "Ask on WhatsApp", external: true },
      ]}
      sections={[
        { id: "emergency", h: "In an emergency", body: (
          <p>For chest pain, trouble breathing, severe bleeding, loss of consciousness or any emergency, call <a href="tel:911">911</a> or go to the nearest hospital. None of the services below is an emergency service.</p>
        ) },
        { id: "services", h: "Which service does what", body: (
          <>
            <div className="overflow-x-auto">
              <table>
                <thead><tr><th>Service</th><th>What happens</th><th>Price (USD)</th></tr></thead>
                <tbody>
                  <tr><td><Link href="/hotel-doctor-cabo">Doctor at your hotel</Link></td><td>A doctor examines you in your room, or where your hotel allows it.</td><td>${P.hotel}</td></tr>
                  <tr><td><Link href="/hotel-doctor-cabo">Doctor at a villa, Airbnb or home</Link></td><td>The same visit. You send the location pin and the gate instructions.</td><td>${P.hotel}</td></tr>
                  <tr><td><Link href="/doctor-consultation#book-video">Video consultation</Link></td><td>You talk to a doctor from your phone. No physical exam.</td><td>${P.video}</td></tr>
                  <tr><td><Link href="/doctor-consultation#book-clinic-visit">Clinic visit</Link></td><td>You go to {DOCTOR.clinic}, in Centro, Cabo San Lucas.</td><td>${P.clinic}</td></tr>
                  <tr><td><Link href="/iv-therapy">Mobile IV therapy</Link></td><td>A licensed nurse gives the IV where you are staying, after a medical assessment. It does not replace seeing a doctor.</td><td>From ${ivPrice(drip, "mobile")}</td></tr>
                  <tr><td><Link href="/pharmacy-delivery-cabo-san-lucas">Pharmacy delivery</Link></td><td>A pharmacist confirms your list and we bring it to you.</td><td>Price of the products; delivery is free from ${SITE.freeDeliveryFrom}</td></tr>
                </tbody>
              </table>
            </div>
            <p>Prices include taxes. Medicine, <Link href="/lab-tests-imaging">lab tests and imaging</Link> are quoted separately, before you agree.</p>
          </>
        ) },
        { id: "hours", h: "Hours are different for each service", body: (
          <ul>
            <li><strong>Pharmacy delivery:</strong> {SITE.deliveryHours.label}.</li>
            <li><strong>Doctor and nurse visits:</strong> by appointment, with start times from 9 am to 9 pm.</li>
            <li><strong>Clinic:</strong> every day, 9 am to 11 pm.</li>
            <li><strong>Walk-in pharmacies:</strong> {LOCATIONS.length} RMC Pharmacy stores in Cabo San Lucas, each with <Link href="/locations">its own hours</Link>.</li>
          </ul>
        ) },
        { id: "where", h: "What changes with where you stay", body: (
          <>
            <p><strong>Cabo San Lucas.</strong> You have every option: the clinic and the walk-in pharmacies are in Centro and around the Marina, and the doctor, the nurse and our delivery come to you.</p>
            <p><strong>Tourist Corridor.</strong> Resorts here are spread out along the highway between both towns, and most have a security gate. A visit or a delivery saves you the trip, but the gate or reception needs to know who is coming. See <Link href="/hotel-doctor-cabo#tourist-corridor">doctor visits</Link> and <Link href="/iv-therapy#tourist-corridor">IV therapy</Link> in the Corridor.</p>
            <p><strong>San José del Cabo.</strong> We don&apos;t have a store or a clinic in San José. The doctor, the nurse and the pharmacy delivery travel there. Read <Link href="/how-to-book-a-doctor-at-your-hotel-san-jose-del-cabo">how to book a doctor in San José</Link> and <Link href="/pharmacy-delivery-san-jose-del-cabo-2">pharmacy delivery in San José</Link>.</p>
          </>
        ) },
        { id: "who", h: "Who does what at CMC", body: (
          <p>CMC takes your request and coordinates it. RMC Pharmacy prepares the pharmacy orders. Doctors from PharmacyDoctors and {DOCTOR.clinic} see patients. More in <Link href="/about-us-pharmacy-delivery">about us</Link>.</p>
        ) },
      ]}
      faq={FAQ}
      note={<>General information about services and prices, not medical advice. {SITE.name} is not affiliated with any hotel. Not for emergencies: call 911.</>}
    />
  );
}
