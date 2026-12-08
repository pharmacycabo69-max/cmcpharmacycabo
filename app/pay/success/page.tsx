import type { Metadata } from "next";
import Link from "next/link";
import { getStripe } from "@/lib/stripe";
import { FOLIO_RE } from "@/lib/paylink";
import { dlabel } from "@/lib/cabotime";
import { SITE } from "@/lib/site";
import { TrackOnLoad } from "@/components/TrackOnLoad";

export const metadata: Metadata = { title: "Payment received", robots: { index: false, follow: false } };

/** After a pay-link payment: "Payment received · Appointment confirmed" only when Stripe says the session is paid. */
export default async function PaySuccess({ searchParams }: { searchParams: Promise<{ session_id?: string; folio?: string }> }) {
  const { session_id, folio: f } = await searchParams;
  let paid = false, m: Record<string, string> = {}, total = 0;
  const stripe = getStripe();
  if (stripe && session_id?.startsWith("cs_")) {
    try {
      const s = await stripe.checkout.sessions.retrieve(session_id);
      if (s.metadata?.brand === "cmc") { paid = s.payment_status === "paid"; m = s.metadata as Record<string, string>; total = (s.amount_total ?? 0) / 100; }
    } catch { /* invalid id, or the key cannot read sessions */ }
  }
  const already = !session_id && f && FOLIO_RE.test(f); // /api/pay/checkout found this folio already paid
  const folio = m.folio || (already ? f : "");
  const [d, t] = (m.appt ?? "").split(" ");
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      {paid && folio && <TrackOnLoad event="medical_payment_confirmed" onceKey={`paid-${session_id}`} params={{ service: m.service, value: total, transaction_id: folio }} />}
      <h1 className="font-display text-3xl font-bold text-navy">{paid ? "Payment received · Appointment confirmed" : already ? "This booking is already paid" : "We’re confirming your payment"}</h1>
      <p className="mt-4 text-slate-600">
        {paid
          ? `Folio ${folio}${d ? ` · ${dlabel(d)}${t ? `, ${t} (Los Cabos time)` : ""}` : ""}. Stripe emailed you the receipt. We will contact you on WhatsApp before the visit.`
          : already
            ? `Folio ${folio} has a payment on record, so nothing new was charged.`
            : "If your bank is still processing it, we email you when it completes. Nothing is confirmed until the payment is received."}
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <a href={SITE.whatsapp} className="btn btn-wa">WhatsApp {SITE.whatsappDisplay}</a>
        <Link href="/" className="btn btn-outline">Back home</Link>
      </div>
    </div>
  );
}
