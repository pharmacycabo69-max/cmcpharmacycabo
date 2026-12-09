import { NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { payKind, videoPaymentsEnabled } from "@/lib/booking";
import { readPayToken } from "@/lib/paylink";

/**
 * POST /api/pay/checkout — pays a signed link (confirmed appointment or approved quote) with Stripe Checkout.
 * The amount comes from the signed token, checked against the price list (lib/booking.ts PAYABLE); never from the form.
 * Stripe gets only folio, brand, generic kind/service id, amount and the confirmed slot: no clinical data.
 * Same link paid twice (double tap, back + pay) → same idempotency key → the same Checkout Session.
 */
export async function POST(req: Request) {
  let token = "";
  try { token = String((await req.formData()).get("t") ?? ""); } catch { /* handled below */ }
  const r = readPayToken(token);
  const page = (q: string) => NextResponse.redirect(new URL(`/pay?t=${encodeURIComponent(token)}&${q}`, req.url), 303);
  if (!r.ok) return page("error=invalid");
  const l = r.link;
  if (l.s === "video" && !videoPaymentsEnabled()) return page("error=config");
  const stripe = getStripe();
  if (!stripe) return page("error=config");

  // One folio is paid once: after Stripe's 24 h idempotency window, look for a succeeded payment before charging again.
  try {
    const found = await stripe.paymentIntents.search({ query: `metadata['folio']:'${l.f}' AND metadata['brand']:'cmc' AND status:'succeeded'`, limit: 1 });
    if (found.data.length) return NextResponse.redirect(new URL(`/pay/success?folio=${l.f}`, req.url), 303);
  } catch { /* search unavailable: the idempotency key below still protects double taps */ }

  const origin = new URL(req.url).origin;
  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [{ quantity: 1, price_data: { currency: "usd", unit_amount: l.a, product_data: { name: payKind(l.s) === "quote" ? "Health service — approved quote — CMC Pharmacy Cabo" : "Health service booking — CMC Pharmacy Cabo" } } }],
      metadata: { folio: l.f, brand: "cmc", kind: payKind(l.s), service: l.s, appt: `${l.d} ${l.t}`, service_usd: (l.a / 100).toFixed(2), tip_usd: "0.00" },
      payment_intent_data: { description: `Health service ${l.f}`, metadata: { folio: l.f, brand: "cmc" } },
      success_url: `${origin}/pay/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/pay?t=${encodeURIComponent(token)}&cancelled=1`,
    }, { idempotencyKey: `cmc-pay-${l.f}-${l.s}-${l.a}-${l.d}-${l.t}` });
    if (!session.url) return page("error=stripe");
    return NextResponse.redirect(session.url, 303);
  } catch (e) {
    console.error("stripe pay-link checkout failed", (e as Error).message);
    return page("error=stripe");
  }
}

export const dynamic = "force-dynamic";
