import type { Metadata } from "next";
import Link from "next/link";
import { GuidePage } from "@/components/GuidePage";
import { IV, IV_DRIPS, IV_GROUP, ivPrice } from "@/lib/ivtherapy";
import { dripHref } from "@/lib/ivpages";
import { SITE } from "@/lib/site";

/** Guide: price only. Every amount comes from lib/ivtherapy (same source as the checkout). */
const PATH = "/mobile-iv-therapy-cost-los-cabos";
const get = (id: string) => IV_DRIPS.find((d) => d.id === id)!;
const std = get("hydration-boost"), myers = get("myers-cocktail-classic"), nad = get("nad-performance");
const m = ivPrice(std, "mobile");
const DESCRIPTION = `Mobile IV therapy in Los Cabos costs $${m} USD per person for a standard IV, taxes included. Total Wellness IV $${ivPrice(myers, "mobile")}, NAD+ $${ivPrice(nad, "mobile")}. Group and clinic prices.`;

export const metadata: Metadata = {
  title: { absolute: "How Much Does Mobile IV Therapy Cost in Los Cabos? | CMC" },
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { url: PATH, type: "article", images: ["/opengraph-image"] },
};

const FAQ = [
  { q: "How much does mobile IV therapy cost in Los Cabos?", a: `At CMC Pharmacy Cabo, a standard IV at your hotel, villa or home is $${m} USD per person, taxes included. Total Wellness IV (Myers) is $${ivPrice(myers, "mobile")} and NAD+ is $${ivPrice(nad, "mobile")}.` },
  { q: "Is it more expensive in San José del Cabo?", a: "No. The price is the same in Cabo San Lucas, San José del Cabo and the Tourist Corridor." },
  { q: "Do I have to tip?", a: "No. The booking form suggests a tip for the nurse, and you can change it to 0% before you pay." },
];

const ROWS: [string, number, number][] = [["Standard IV", m, ivPrice(std, "clinic")], ["Total Wellness IV (Myers)", ivPrice(myers, "mobile"), ivPrice(myers, "clinic")], ["NAD+", ivPrice(nad, "mobile"), ivPrice(nad, "clinic")]];

export default function IvCostGuide() {
  const wa = `https://wa.me/${IV.whatsapp}?text=${encodeURIComponent("Hi! I have a question about IV therapy prices.")}`;
  return (
    <GuidePage
      path={PATH}
      crumbs={[{ name: "IV therapy", href: "/iv-therapy" }, { name: "IV therapy cost", href: PATH }]}
      eyebrow="Guide · Prices"
      h1="How much does mobile IV therapy cost in Los Cabos?"
      description={DESCRIPTION}
      updated="2026-12-09"
      intro={<p>A standard IV at your hotel, villa or home costs <strong>${m} USD per person</strong>, taxes included. These are the prices of CMC Pharmacy Cabo, the same in Cabo San Lucas, San José del Cabo and the Corridor.</p>}
      actions={[
        { href: "/iv-therapy#drips", label: "See drips and book", primary: true },
        { href: wa, label: "Ask on WhatsApp", external: true },
      ]}
      sections={[
        { id: "prices", h: "Prices per person", body: (
          <>
            <div className="overflow-x-auto">
              <table>
                <thead><tr><th>IV</th><th>At your hotel or villa</th><th>In clinic, Cabo San Lucas</th></tr></thead>
                <tbody>{ROWS.map(([n, a, b]) => <tr key={n}><td>{n}</td><td>${a}</td><td>${b}</td></tr>)}</tbody>
              </table>
            </div>
            <p>US dollars, taxes included. A standard IV is, for example, <Link href={dripHref("hydration-boost")}>IV hydration</Link>, the drip <Link href={dripHref("jet-lag-recovery")}>after a long flight</Link>, the one <Link href={dripHref("athletic-performance")}>after golf or a workout</Link> or the one <Link href={dripHref("beauty-glow")}>with glutathione</Link>. Compare them all in the <Link href="/iv-therapy#drips">IV drip menu</Link>, or read about <Link href={dripHref("myers-cocktail-classic")}>Total Wellness IV</Link> and <Link href={dripHref("nad-performance")}>NAD+</Link>.</p>
          </>
        ) },
        { id: "today", h: "What you pay today", body: (
          <p>For one or two people you pay the full price by card when you book. The tip is optional. Then we confirm the nurse, the time and access; if we cannot attend you, we refund 100%.</p>
        ) },
        { id: "groups", h: "Groups", body: (
          <p>From {IV_GROUP.min} people, a group at your hotel or villa pays ${IV_GROUP.perPerson} per person: for example, {IV_GROUP.min} people are ${IV_GROUP.min * IV_GROUP.perPerson} USD in total. You pay nothing when you ask. Read <Link href="/group-iv-therapy-villa-cabo">how to arrange group IV therapy at a villa</Link>.</p>
        ) },
        { id: "extra", h: "What can change the total", body: (
          <ul>
            <li><strong>The drip.</strong> Total Wellness IV and NAD+ cost more than a standard IV.</li>
            <li><strong>Where.</strong> Going to the clinic costs less, except for NAD+, which is the same.</li>
            <li><strong>Your property.</strong> If your resort charges a visitor fee, it is separate. Ask reception: <Link href="/iv-therapy-at-your-resort-cabo">can I book IV therapy at my resort?</Link></li>
            <li><strong>Areas outside Los Cabos, such as East Cape.</strong> By arrangement: ask us first.</li>
          </ul>
        ) },
      ]}
      faq={FAQ}
      note={<>Prices of {SITE.name} in US dollars, taxes included. IV therapy requires a medical assessment first. Not for emergencies: call 911.</>}
    />
  );
}
