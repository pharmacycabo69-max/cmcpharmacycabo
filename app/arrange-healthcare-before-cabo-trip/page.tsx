import type { Metadata } from "next";
import Link from "next/link";
import { GuidePage } from "@/components/GuidePage";
import { IV, IV_GROUP } from "@/lib/ivtherapy";
import { SITE } from "@/lib/site";
import { MEDICAL_PRICES as P } from "@/lib/team";
import { WA, waHref } from "@/lib/whatsapp";

/** Guide: what can be arranged from home. Logistics of our own services; no packing-list or treatment advice (other posts cover packing). */
const PATH = "/arrange-healthcare-before-cabo-trip";
const DESCRIPTION = "Before you fly to Cabo: check your insurance, ask about your prescriptions, reserve an IV or doctor visit, and find out how your hotel or villa lets visitors in.";

export const metadata: Metadata = {
  title: { absolute: "Healthcare Before Your Cabo Trip: What to Arrange | CMC" },
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { url: PATH, type: "article", images: ["/opengraph-image"] },
};

const FAQ = [
  { q: "Can I book a doctor or an IV before I arrive in Cabo?", a: `Yes. You can choose a date up to ${IV.maxDays} days ahead, in Los Cabos time. Doctor visits at your hotel ($${P.hotel} USD) and IV therapy for one or two people are paid by card when you book. We then confirm the time and access on WhatsApp.` },
  { q: "Can you have my medicine ready when I land?", a: `Send us the list before your trip. A pharmacist checks availability, prescription requirements and the total, and we agree on a delivery time within our hours, ${SITE.deliveryHours.label}. Nothing is charged until you agree.` },
  { q: "Will my insurance cover a doctor in Cabo?", a: "It depends on your policy. We accept international health and travel insurance from the United States and Canada, subject to verification, and we check it with you before the visit. We can't promise coverage." },
];

export default function BeforeTripGuide() {
  return (
    <GuidePage
      path={PATH}
      crumbs={[{ name: "Guides", href: "/blog" }, { name: "Before your trip", href: PATH }]}
      eyebrow="Guide · Before you travel"
      h1="What healthcare to arrange before you arrive in Cabo"
      description={DESCRIPTION}
      updated="2026-12-22"
      intro={<p>Most visitors only look for a doctor or a pharmacy once they need one. If you take regular medicine, travel with a group or want an appointment for a specific day, four things are easier to settle from home.</p>}
      actions={[
        { href: "/doctor-consultation", label: "See doctor options", primary: true },
        { href: waHref(WA.general), label: "Ask on WhatsApp", external: true },
      ]}
      sections={[
        { id: "insurance", h: "1. Check your insurance", body: (
          <p>Ask your insurer whether your policy covers medical care in Mexico, and whether you pay first and claim later. Then tell us the insurer&apos;s name and the service you need, and we verify it with you. Please don&apos;t send policy documents through the website. See <Link href="/international-insurance">how insurance verification works</Link>.</p>
        ) },
        { id: "medicine", h: "2. Ask about the medicines you take", body: (
          <>
            <p>Some medicines need a prescription in Mexico, and a name you know at home may be sold here under a different one. Before you travel:</p>
            <ul>
              <li>Read <Link href="/prescription-requirements">which prescriptions are accepted</Link>.</li>
              <li>Take a clear photo of each box or label, and keep a copy of your prescriptions.</li>
              <li>If you may need more during your stay, <Link href="/request">send us the list</Link> so a pharmacist can check it.</li>
            </ul>
          </>
        ) },
        { id: "book", h: "3. Reserve what has a date", body: (
          <ul>
            <li><strong>IV therapy for one or two people:</strong> choose the drip, the day and the place in the <Link href="/iv-therapy#drips">IV menu</Link>. A medical assessment always comes first.</li>
            <li><strong>Groups of {IV_GROUP.min} or more:</strong> one person writes for everyone and nobody pays until we confirm. See <Link href="/group-iv-therapy-villa-cabo">group IV at a villa</Link>.</li>
            <li><strong>Doctor visit:</strong> book it for a day after you check in, so reception already has you registered. <Link href="/hotel-doctor-cabo">How a hotel visit works</Link>.</li>
          </ul>
        ) },
        { id: "access", h: "4. Ask your hotel or villa about visitors", body: (
          <>
            <p>Each property sets its own rules. Two questions to send with your reservation:</p>
            <ul>
              <li>Can an outside doctor or nurse come to my room, and what do you need to register the visit?</li>
              <li>Where do you receive pharmacy deliveries: reception, the gate or the room?</li>
            </ul>
            <p>For a villa, ask the manager for the location pin and the gate instructions, and decide who will meet the visitor.</p>
          </>
        ) },
        { id: "save", h: "What to keep on your phone", body: (
          <ul>
            <li>911, the emergency number in Mexico.</li>
            <li>The phone number of your insurer for calls from abroad.</li>
            <li>Our WhatsApp for non-urgent care and pharmacy: <a href={waHref(WA.general)} target="_blank" rel="noopener">{SITE.whatsappDisplay}</a>.</li>
          </ul>
        ) },
      ]}
      faq={FAQ}
      note={<>General information, not medical advice. Ask your own doctor about your health before you travel. For an emergency in Mexico, call 911.</>}
    />
  );
}
