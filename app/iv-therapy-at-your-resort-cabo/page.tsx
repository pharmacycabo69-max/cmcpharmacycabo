import type { Metadata } from "next";
import Link from "next/link";
import { GuidePage } from "@/components/GuidePage";
import { IV, IV_DRIPS, ivPrice } from "@/lib/ivtherapy";
import { dripHref } from "@/lib/ivpages";
import { SITE } from "@/lib/site";

/** Guide: can a visiting nurse come to a resort? Access only (prices and groups have their own guides). No hotel policy is stated as fact. */
const PATH = "/iv-therapy-at-your-resort-cabo";
const DESCRIPTION = "Can you book IV therapy at your resort in Cabo? Usually you need the hotel's OK for a visiting nurse. What to ask reception, and what happens if they say no.";

export const metadata: Metadata = {
  title: { absolute: "Can I Book IV Therapy at My Resort in Cabo? | CMC" },
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { url: PATH, type: "article", images: ["/opengraph-image"] },
};

const ref = IV_DRIPS.find((d) => d.id === "hydration-boost") ?? IV_DRIPS[0];
const clinic = ivPrice(ref, "clinic");

const FAQ = [
  { q: "Can I book IV therapy at my resort in Cabo?", a: "Yes, if your resort lets an outside nurse in. Each property decides, so ask reception or your concierge before you book. Then book online, and we confirm the nurse, the time and how to enter." },
  { q: "What if my resort doesn't allow outside nurses?", a: `Tell us as soon as you know. You can have the IV in clinic in Cabo San Lucas instead (Standard IV $${clinic} USD). If we cannot attend you, we refund 100%.` },
  { q: "Is CMC Pharmacy Cabo part of the hotel?", a: "No. We are an independent service and we are not affiliated with any hotel or resort." },
];

export default function IvResortGuide() {
  const wa = `https://wa.me/${IV.whatsapp}?text=${encodeURIComponent("Hi! I have a question about IV therapy at my resort.")}`;
  return (
    <GuidePage
      path={PATH}
      crumbs={[{ name: "IV therapy", href: "/iv-therapy" }, { name: "IV therapy at your resort", href: PATH }]}
      eyebrow="Guide · Mobile IV therapy"
      h1="Can I book IV therapy at my resort in Cabo?"
      description={DESCRIPTION}
      updated="2026-12-09"
      intro={<p>Yes, if your resort lets an outside nurse in. Every property sets its own rules for visitors, so one question to reception before you book saves time. Here is what to ask and what we confirm with you.</p>}
      actions={[
        { href: "/iv-therapy#book", label: "Book mobile IV therapy", primary: true },
        { href: wa, label: "Ask on WhatsApp", external: true },
      ]}
      sections={[
        { id: "ask", h: "What to ask reception", body: (
          <>
            <p>You can use these words: <em>“I booked a visiting nurse for an IV session. Can the nurse come to my room, and what do you need to register the visit?”</em></p>
            <ul>
              <li>Can an outside nurse enter, and where can the session take place: your room or another private space?</li>
              <li>Do they need the nurse&apos;s name or an arrival time? Tell us, and we send it when we confirm.</li>
              <li>Is there a visitor fee or a form? Any fee is set and charged by the property, not by us.</li>
            </ul>
          </>
        ) },
        { id: "when", h: "When to ask", body: (
          <p>Ask before you pay. If you book first, we still confirm access with you on WhatsApp before the nurse leaves. If we cannot attend you, we refund 100%. Flying in? For the <Link href={dripHref("jet-lag-recovery")}>drip after a long flight</Link>, pick a time after you check in.</p>
        ) },
        { id: "no", h: "If the resort says no", body: (
          <p>You can have your IV in clinic in Cabo San Lucas: Standard IV ${clinic} USD, taxes included. Choose “In clinic” in the <Link href="/iv-therapy#drips">IV drip menu</Link>. If you are staying in San José del Cabo, count the trip to Cabo San Lucas.</p>
        ) },
        { id: "villa", h: "Villas and gated communities", body: (
          <p>At a villa you are the host, so access depends on the gate. Send us the location pin, the gate instructions and who will meet the nurse. For three people or more, see <Link href="/group-iv-therapy-villa-cabo">group IV therapy at a villa</Link>.</p>
        ) },
      ]}
      faq={FAQ}
      note={<>{SITE.name} is an independent service and is not affiliated with any hotel. IV therapy requires a medical assessment first. Not for emergencies: call 911.</>}
    />
  );
}
