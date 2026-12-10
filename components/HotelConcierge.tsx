import Link from "next/link";
import { deliveryAreas, hotelName } from "@/lib/content";

/**
 * CMC's own angle on its medical services (SEO plan 2026-12-06): a hotel concierge that brings the pharmacy, the
 * doctor and the IV nurse to where the guest is staying (the property decides how far visitors go in). Copy is unique to CMC (not shared with the group's other sites) and
 * links the hotel delivery pages, the local signal the other brands do not have. No affiliation with any hotel.
 */
type Topic = "iv" | "doctor" | "hotel-doctor";

const COPY: Record<Topic, { title: string; body: string[] }> = {
  iv: {
    title: "Staying at a resort? How access works",
    body: [
      "Each resort decides how visitors come in. Many ask them to register at the front desk or the entrance. After you book, we agree with you how the nurse enters and where to meet you. Find your hotel below; we are not affiliated with the hotels listed.",
    ],
  },
  doctor: {
    title: "One concierge for the doctor and the pharmacy",
    body: [
      "Guests usually need two things when they get sick on vacation: someone to see them and whatever the doctor recommends afterwards. With CMC both go through the same WhatsApp: we book the video call or the visit, and we deliver the pharmacy items to your hotel or villa.",
    ],
  },
  "hotel-doctor": {
    title: "Built for hotel guests",
    body: [
      "CMC is a delivery and concierge service for people staying in Los Cabos hotels and villas. The doctor visits you where you are staying, under your property's visitor rules, and our pharmacy can deliver what the doctor prescribes. Find your resort below for delivery details. We are not affiliated with the hotels listed.",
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
