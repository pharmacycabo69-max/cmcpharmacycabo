import Link from "next/link";
import { deliveryAreas, hotelName } from "@/lib/content";

/**
 * CMC's own angle on its medical services (SEO plan 2026-12-06): a hotel concierge that brings the pharmacy, the
 * doctor and the IV nurse to the guest's room. Copy is unique to CMC (not shared with the group's other sites) and
 * links the hotel delivery pages, the local signal the other brands do not have. No affiliation with any hotel.
 */
type Topic = "iv" | "doctor" | "hotel-doctor";

const COPY: Record<Topic, { title: string; body: string[] }> = {
  iv: {
    title: "Your IV, arranged like room service",
    body: [
      "CMC works as a pharmacy concierge for hotel guests. You send one WhatsApp with your hotel or villa and a preferred time, and we organize the nurse, the drip and anything else you need from the pharmacy, delivered together.",
      "Many resorts only allow visitors through the front desk or the entrance. We coordinate the hand-over with you so the visit fits your hotel's rules.",
    ],
  },
  doctor: {
    title: "One concierge for the doctor and the pharmacy",
    body: [
      "Guests usually need two things when they get sick on vacation: someone to see them and whatever the doctor recommends afterwards. With CMC both go through the same WhatsApp: we book the video call or the visit, and we deliver the pharmacy items to your room.",
    ],
  },
  "hotel-doctor": {
    title: "Built for hotel guests",
    body: [
      "CMC is a delivery and concierge service for people staying in Los Cabos hotels and villas. The doctor comes to your room, and pharmacy items can arrive with the visit. Find your resort below for delivery details. We are not affiliated with the hotels listed.",
    ],
  },
};

/** `inset`: the page already wraps it in a width-limited container, so only vertical spacing is added. */
export function HotelConcierge({ topic, inset = false }: { topic: Topic; inset?: boolean }) {
  const copy = COPY[topic];
  const hotels = deliveryAreas().slice(0, 12);
  return (
    <section className={inset ? "py-10" : "section"} aria-labelledby={`concierge-${topic}`}>
      <h2 id={`concierge-${topic}`} className={inset ? "text-xl font-semibold" : "h2"}>{copy.title}</h2>
      {copy.body.map((p) => (
        <p key={p} className="mt-3 max-w-2xl text-slate-600">{p}</p>
      ))}
      {hotels.length > 0 && (
        <ul className="mt-5 flex flex-wrap gap-2">
          {hotels.map((p) => (
            <li key={p.slug}>
              <Link href={`/${p.slug}`} className="inline-block rounded-full border border-line bg-white px-3 py-1.5 text-sm text-navy transition hover:border-brand hover:text-brand">{hotelName(p.title)}</Link>
            </li>
          ))}
        </ul>
      )}
      <Link href="/delivery-areas" className="btn btn-outline mt-6">Find your hotel</Link>
    </section>
  );
}
