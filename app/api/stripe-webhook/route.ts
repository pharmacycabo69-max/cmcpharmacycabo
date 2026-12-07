// POST /api/stripe-webhook — emails the team once per CMC payment, failed payment or refund (owner, 2026-12-07).
// Env: STRIPE_SECRET_KEY (refund lookup), STRIPE_WEBHOOK_SECRET (whsec_...), RESEND_API_KEY, NOTIFY_EMAIL (comma-separated), NOTIFY_FROM (optional).
// Stripe events: checkout.session.completed, checkout.session.async_payment_succeeded,
// checkout.session.async_payment_failed, charge.refunded. Payments of other brands (metadata.brand != "cmc") are ignored.
// The email carries only folio, amounts and the Stripe link: the booking details went to the team before payment.
import crypto from "node:crypto";
import { getStripe } from "@/lib/stripe";

const TOLERANCE_SECONDS = 300;

function verify(raw: string, header: string | null, secret: string) {
  if (!header) return false;
  const pairs = header.split(",").map((p) => p.trim().split("="));
  const t = pairs.find((p) => p[0] === "t")?.[1];
  const sigs = pairs.filter((p) => p[0] === "v1").map((p) => p[1]);
  if (!t || !sigs.length || Math.abs(Date.now() / 1000 - Number(t)) > TOLERANCE_SECONDS) return false;
  const expected = Buffer.from(crypto.createHmac("sha256", secret).update(`${t}.${raw}`).digest("hex"));
  return sigs.some((s) => { const b = Buffer.from(s); return b.length === expected.length && crypto.timingSafeEqual(expected, b); });
}

type Obj = {
  metadata?: Record<string, string>; amount_total?: number; amount_refunded?: number; currency?: string;
  payment_intent?: string | null; payment_status?: string; id?: string;
};

const usd = (c?: number) => `$${((c ?? 0) / 100).toFixed(2)}`;
const link = (pi?: string | null) => (pi ? `Stripe: https://dashboard.stripe.com/payments/${pi}` : "");

function compose(type: string, o: Obj): { subject: string; text: string } | null {
  const m = o.metadata ?? {};
  if (m.brand !== "cmc") return null; // shared Stripe account: other brands' payments are not ours
  const folio = m.folio || "no folio";
  const cur = (o.currency || "usd").toUpperCase();
  if (type === "charge.refunded") {
    return { subject: `CMC refund ${folio}: ${usd(o.amount_refunded)} ${cur}`, text: [`Folio: ${folio}`, `Refunded: ${usd(o.amount_refunded)} ${cur}`, link(o.payment_intent)].filter(Boolean).join("\n") };
  }
  if (type === "checkout.session.async_payment_failed") {
    return { subject: `CMC payment FAILED ${folio}`, text: [`Folio: ${folio}`, "The bank declined or did not complete the payment. Contact the client on WhatsApp.", link(o.payment_intent)].filter(Boolean).join("\n") };
  }
  const paid = type === "checkout.session.async_payment_succeeded" || (type === "checkout.session.completed" && o.payment_status === "paid");
  if (!paid) return null;
  return {
    subject: `CMC paid ${folio}: ${usd(o.amount_total)} ${cur}`,
    text: [`Folio: ${folio}`, `Type: ${m.kind || "-"}`, `Service: $${m.service_usd || "-"}`, `Tip: $${m.tip_usd || "0.00"}`, `Total paid: ${usd(o.amount_total)} ${cur}`, link(o.payment_intent)].filter(Boolean).join("\n"),
  };
}

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret || !process.env.RESEND_API_KEY || !process.env.NOTIFY_EMAIL) {
    console.error("Webhook not configured: set STRIPE_WEBHOOK_SECRET, RESEND_API_KEY and NOTIFY_EMAIL");
    return new Response("Webhook not configured", { status: 500 });
  }
  const raw = await req.text(); // exact body, required for signature verification
  if (!verify(raw, req.headers.get("stripe-signature"), secret)) return new Response("Invalid signature", { status: 400 });

  let event: { type: string; data?: { object?: Obj } };
  try { event = JSON.parse(raw); } catch { return new Response("Bad JSON", { status: 400 }); }
  const obj = event.data?.object;
  // A refunded charge does not carry the PaymentIntent's metadata: read brand and folio from the PaymentIntent.
  if (obj && event.type === "charge.refunded" && !obj.metadata?.brand && obj.payment_intent) {
    try { const pi = await getStripe()?.paymentIntents.retrieve(obj.payment_intent); if (pi) obj.metadata = pi.metadata as Record<string, string>; } catch { /* key cannot read it: ignored below */ }
  }
  const msg = obj ? compose(event.type, obj) : null;
  if (!msg) return new Response("ignored", { status: 200 });

  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.NOTIFY_FROM || "Bookings <onboarding@resend.dev>",
      to: process.env.NOTIFY_EMAIL.split(",").map((x) => x.trim()).filter(Boolean),
      subject: msg.subject, text: msg.text,
    }),
  });
  if (!r.ok) { console.error("notify failed", r.status); return new Response("notify failed", { status: 500 }); } // Stripe retries
  return new Response("ok", { status: 200 });
}
