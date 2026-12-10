// Stripe webhook helpers (server only): signature check and the team email for each CMC event.
import crypto from "node:crypto";

const TOLERANCE_SECONDS = 300;

export function verify(raw: string, header: string | null, secret: string, now = Date.now() / 1000) {
  if (!header) return false;
  const pairs = header.split(",").map((p) => p.trim().split("="));
  const t = pairs.find((p) => p[0] === "t")?.[1];
  const sigs = pairs.filter((p) => p[0] === "v1").map((p) => p[1]);
  if (!t || !sigs.length || Math.abs(now - Number(t)) > TOLERANCE_SECONDS) return false;
  const expected = Buffer.from(crypto.createHmac("sha256", secret).update(`${t}.${raw}`).digest("hex"));
  return sigs.some((s) => { const b = Buffer.from(s); return b.length === expected.length && crypto.timingSafeEqual(expected, b); });
}

export type StripeObj = {
  metadata?: Record<string, string>; amount_total?: number; amount_refunded?: number; currency?: string;
  payment_intent?: string | null; payment_status?: string; id?: string; livemode?: boolean;
  customer_email?: string | null; customer_details?: { name?: string | null; phone?: string | null; email?: string | null } | null;
};

/** A Checkout Session whose money is in: card payments on completed, delayed methods on async success. */
export const isPaid = (type: string, o: StripeObj) =>
  type === "checkout.session.async_payment_succeeded" || (type === "checkout.session.completed" && o.payment_status === "paid");

const usd = (c?: number) => `$${((c ?? 0) / 100).toFixed(2)}`;
const link = (pi?: string | null) => (pi ? `Stripe: https://dashboard.stripe.com/payments/${pi}` : "");

export function compose(type: string, o: StripeObj): { subject: string; text: string; key: string } | null {
  const m = o.metadata ?? {};
  if (m.brand !== "cmc") return null; // shared Stripe account: other brands' payments are not ours
  const folio = m.folio || "no folio";
  const cur = (o.currency || "usd").toUpperCase();
  if (type === "charge.refunded") {
    return { key: `refund-${o.id}-${o.amount_refunded}`, subject: `CMC refund ${folio}: ${usd(o.amount_refunded)} ${cur}`, text: [`Folio: ${folio}`, `Refunded: ${usd(o.amount_refunded)} ${cur}`, link(o.payment_intent)].filter(Boolean).join("\n") };
  }
  if (type === "checkout.session.async_payment_failed") {
    return { key: `failed-${o.id}`, subject: `CMC payment FAILED ${folio}`, text: [`Folio: ${folio}`, "The bank declined or did not complete the payment. Contact the client on WhatsApp.", link(o.payment_intent)].filter(Boolean).join("\n") };
  }
  if (!isPaid(type, o)) return null;
  return {
    key: `paid-${o.id}`, // one Checkout Session = one paid booking = one email, whichever event reports it
    subject: `CMC paid ${folio}: ${usd(o.amount_total)} ${cur}`,
    text: [
      `Folio: ${folio}`, `Type: ${m.kind || "-"}`, m.service ? `Service id: ${m.service}` : "", `Service: $${m.service_usd || "-"}`, `Tip: $${m.tip_usd || "0.00"}`,
      Number(m.people) > 1 ? `People: ${m.people}` : "", `Total paid: ${usd(o.amount_total)} ${cur}`, m.src ? `Came from: ${m.src}` : "", m.entry ? `First page: ${m.entry}` : "", m.lang === "es" ? "Language: Spanish (the client booked in Spanish)" : "", "Status: payment received.",
      m.kind === "iv" || m.direct === "1"
        ? `Next: confirm ${m.kind === "iv" ? "nurse" : "doctor"} and exact time with the client on WhatsApp (appointment confirmed once agreed). If we cannot attend, refund 100%.`
        : "The time was confirmed before the link was sent: the appointment is now confirmed.",
      link(o.payment_intent),
    ].filter(Boolean).join("\n"),
  };
}

