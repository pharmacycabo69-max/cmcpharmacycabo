// POST /api/stripe-webhook — emails the team once per CMC payment, failed payment or refund (owner, 2026-12-07).
// Env: STRIPE_SECRET_KEY (refund lookup), STRIPE_WEBHOOK_SECRET (whsec_...), RESEND_API_KEY, NOTIFY_EMAIL (comma-separated), NOTIFY_FROM (optional).
// Stripe events: checkout.session.completed, checkout.session.async_payment_succeeded,
// checkout.session.async_payment_failed, charge.refunded. Payments of other brands (metadata.brand != "cmc") are ignored.
// The email carries only folio, amounts and the Stripe link: the booking details went to the team before payment.
// Repeated deliveries of the same event (Stripe retries) send one email: Resend Idempotency-Key per session/charge.
// Paid bookings then go to the QuickTurno agenda (lib/turno.ts) — only after the team email succeeded, so a Stripe retry
// (which happens only when the email failed) never files the booking twice. A repeated delivery of the same payment is not
// filed again either: the PaymentIntent is marked once QuickTurno accepts it. If QuickTurno refuses it, the team gets a
// separate email to add it by hand and Stripe gets 200 (no retry, no duplicate entry).
import { getStripe } from "@/lib/stripe";
import { notifyConfigured, notifyTeam } from "@/lib/notify";

import { compose, isPaid, verify, type StripeObj } from "@/lib/stripe-events";
import { forwardToTurno, turnoAccepts, turnoConfigured } from "@/lib/turno";

/** One QuickTurno entry per payment, however many times Stripe delivers the event. */
async function fileOnce(obj: StripeObj): Promise<boolean> {
  const stripe = getStripe(), pid = obj.payment_intent;
  if (stripe && pid) {
    try { if ((await stripe.paymentIntents.retrieve(pid))?.metadata?.turno === "1") return true; } catch { /* cannot read it: QuickTurno still gets the Idempotency-Key */ }
  }
  const ok = await forwardToTurno(obj);
  if (ok && stripe && pid) {
    try { await stripe.paymentIntents.update(pid, { metadata: { turno: "1" } }); } catch { console.error("turno mark failed"); }
  }
  return ok;
}

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret || !notifyConfigured()) {
    console.error("Webhook not configured: set STRIPE_WEBHOOK_SECRET, RESEND_API_KEY and NOTIFY_EMAIL");
    return new Response("Webhook not configured", { status: 500 });
  }
  const raw = await req.text(); // exact body, required for signature verification
  if (!verify(raw, req.headers.get("stripe-signature"), secret)) return new Response("Invalid signature", { status: 400 });

  let event: { id?: string; type: string; data?: { object?: StripeObj } };
  try { event = JSON.parse(raw); } catch { return new Response("Bad JSON", { status: 400 }); }
  const obj = event.data?.object;
  // A refunded charge does not carry the PaymentIntent's metadata: read brand and folio from the PaymentIntent.
  if (obj && event.type === "charge.refunded" && !obj.metadata?.brand && obj.payment_intent) {
    try { const pi = await getStripe()?.paymentIntents.retrieve(obj.payment_intent); if (pi) obj.metadata = pi.metadata as Record<string, string>; } catch { /* key cannot read it: ignored below */ }
  }
  const msg = obj ? compose(event.type, obj) : null;
  if (!msg) return new Response("ignored", { status: 200 });

  const ok = await notifyTeam(msg.subject, msg.text, `cmc-webhook-${msg.key}`);
  if (!ok) { console.error("notify failed"); return new Response("notify failed", { status: 500 }); } // Stripe retries

  if (obj && isPaid(event.type, obj) && turnoConfigured() && turnoAccepts(obj) && !(await fileOnce(obj))) {
    const folio = obj.metadata?.folio || "no folio";
    await notifyTeam(`CMC agenda: add ${folio} by hand`, `Folio: ${folio}
The payment is confirmed, but QuickTurno did not accept the entry. Add it to the agenda by hand.`, `cmc-turno-failed-${obj.id}`);
  }
  return new Response("ok", { status: 200 });
}
