import Link from "next/link";
import { StayLink } from "@/components/StayLink";
import { hotelZone } from "@/lib/hotels";
import { MEDICAL_PRICES } from "@/lib/team";
import { IV_DRIPS } from "@/lib/ivtherapy";

/** Area anchor shared by /hotel-doctor-cabo and /iv-therapy, from the page slug (no anchor when the area is unclear). */
export function areaAnchor(slug: string): string {
  const z = hotelZone(slug);
  if (z) return z === "sjd" ? "san-jose-del-cabo" : z === "corridor" ? "tourist-corridor" : "cabo-san-lucas";
  if (/san-jose/.test(slug)) return "san-jose-del-cabo";
  if (/corridor|corredor/.test(slug)) return "tourist-corridor";
  if (/cabo-san-lucas|medano|pedregal|marina/.test(slug)) return "cabo-san-lucas";
  return "";
}

/**
 * Links from hotel/area pages to the bookable services (and back from the service pages to the area sections).
 * On a hotel page (`place` given) the doctor and IV links open the booking with this hotel already filled in.
 */
export function ServiceLinks({ slug, place }: { slug: string; place?: string }) {
  const a = areaAnchor(slug);
  const from = Math.min(...IV_DRIPS.map((d) => d.priceUsd));
  const stay = place ? { name: place, zone: hotelZone(slug), slug } : null;
  const items = [
    stay
      ? { href: "/hotel-doctor-cabo#book-home-visit", t: "Book a doctor at this hotel", d: `English-speaking doctor at ${place}, $${MEDICAL_PRICES.hotel} USD, by appointment` }
      : { href: `/hotel-doctor-cabo${a ? `#${a}` : ""}`, t: "Book a doctor at your hotel", d: `English-speaking doctor, $${MEDICAL_PRICES.hotel} USD house call` },
    stay
      ? { href: "/iv-therapy#drips", t: "Book mobile IV therapy", d: `IV therapy at ${place} from $${from} USD` }
      : { href: `/iv-therapy${a ? `#${a}` : "#zones"}`, t: "See mobile IV options", d: `IV therapy at your hotel or villa from $${from} USD` },
    { href: "/doctor-consultation", t: "Video consultation", d: `Talk to a doctor from your room, $${MEDICAL_PRICES.video} USD` },
  ];
  const cls = "block h-full rounded-xl border border-line p-4 text-sm transition hover:border-brand";
  const body = (i: (typeof items)[number]) => (<><span className="block font-semibold text-brand">{i.t}</span><span className="mt-1 block text-slate-600">{i.d}</span></>);
  return (
    <section className="mt-10 rounded-2xl border border-line bg-white p-6" aria-labelledby="health-at-hotel">
      <h2 id="health-at-hotel" className="text-lg font-semibold">Need a doctor or IV therapy{place ? ` at ${place}` : ""}?</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-3">
        {items.map((i, n) => (
          <li key={i.href}>
            {stay && n < 2 ? <StayLink stay={stay} href={i.href} className={cls}>{body(i)}</StayLink> : <Link href={i.href} className={cls}>{body(i)}</Link>}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-slate-500">By appointment, in Los Cabos time. Not for emergencies — call 911.</p>
    </section>
  );
}
