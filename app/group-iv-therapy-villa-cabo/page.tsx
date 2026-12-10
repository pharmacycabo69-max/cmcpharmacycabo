import type { Metadata } from "next";
import Link from "next/link";
import { GuidePage } from "@/components/GuidePage";
import { groupWaHref } from "@/lib/ivgroup";
import { IV_GROUP } from "@/lib/ivtherapy";
import { dripHref } from "@/lib/ivpages";
import { SITE } from "@/lib/site";

/** Guide: logistics of a group IV at a villa. Group rate from lib/ivtherapy; the team confirms everything before any payment. */
const PATH = "/group-iv-therapy-villa-cabo";
const DESCRIPTION = `Group IV therapy at your villa in Cabo: $${IV_GROUP.perPerson} USD per person from ${IV_GROUP.min} people. What to send, how to prepare the villa and when you pay.`;

export const metadata: Metadata = {
  title: { absolute: "Group IV Therapy at a Villa in Cabo: How to Arrange It" },
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { url: PATH, type: "article", images: ["/opengraph-image"] },
};

const FAQ = [
  { q: "How much is group IV therapy at a villa in Cabo?", a: `$${IV_GROUP.perPerson} USD per person from ${IV_GROUP.min} people, taxes included. Ask us about NAD+ and Total Wellness IV for your group.` },
  { q: "Do we pay when we request it?", a: "No. First we confirm nurses, time and access on WhatsApp. Then we tell you how to pay." },
  { q: "Can everyone choose a different drip?", a: "Tell us how many people want each drip when you write. Each person also needs their own medical assessment before the drip." },
];

export default function IvGroupGuide() {
  return (
    <GuidePage
      path={PATH}
      crumbs={[{ name: "IV therapy", href: "/iv-therapy" }, { name: "Group IV at a villa", href: PATH }]}
      eyebrow="Guide · Groups"
      h1="How to arrange group IV therapy at a villa in Cabo"
      description={DESCRIPTION}
      updated="2026-12-09"
      intro={<p>For {IV_GROUP.min} people or more, IV therapy at your villa is <strong>${IV_GROUP.perPerson} USD per person</strong>. One person writes for everyone, we confirm, and you pay after that. Good for bachelor and bachelorette weekends, weddings and family trips.</p>}
      actions={[
        { href: "/iv-therapy#group-iv", label: "Calculate your group price", primary: true },
        { href: groupWaHref(IV_GROUP.min, "villa", ""), label: "Ask on WhatsApp", external: true },
      ]}
      sections={[
        { id: "send", h: "1. What one person sends us", body: (
          <ul>
            <li>How many people, and how many of each drip. In the <Link href="/iv-therapy#group-iv">drip menu</Link> you can mark who wants what, for example <Link href={dripHref("jet-lag-recovery")}>after a flight</Link>, <Link href={dripHref("athletic-performance")}>after golf</Link> or <Link href={dripHref("hydration-boost")}>hydration</Link>.</li>
            <li>The date and the time you prefer, plus a second option.</li>
            <li>The location pin of the villa and the gate instructions.</li>
          </ul>
        ) },
        { id: "price", h: "2. The price", body: (
          <p>{[3, 4, 6].map((n) => `${n} people: $${n * IV_GROUP.perPerson} USD`).join(" · ")}. Taxes included. These totals are for standard drips; we quote NAD+ and Total Wellness IV with your group.</p>
        ) },
        { id: "assess", h: "3. Each person has their own assessment", body: (
          <p>Our medical team reviews the health history of every person before the drip. If IV therapy is not suitable for someone, that person does not get it. Please don&apos;t send other people&apos;s health details in the group message.</p>
        ) },
        { id: "villa", h: "4. Prepare the villa", body: (
          <ul>
            <li>Register the visit at the gate, and tell us who will meet the nurses.</li>
            <li>Choose a cool indoor place with a comfortable chair or sofa for each person.</li>
            <li>With a large group, ask us whether people will go in turns.</li>
          </ul>
        ) },
        { id: "area", h: "Villas in San José del Cabo and the Corridor", body: (
          <p>We come to villas in Cabo San Lucas, San José del Cabo and the Tourist Corridor, at the same group price. See <Link href="/iv-therapy#coverage">where we go</Link>. Staying at a hotel instead? Read <Link href="/iv-therapy-at-your-resort-cabo">IV therapy at your resort</Link>.</p>
        ) },
      ]}
      faq={FAQ}
      note={<>{SITE.name} is an independent service. IV therapy requires a medical assessment first. Not for emergencies: call 911.</>}
    />
  );
}
