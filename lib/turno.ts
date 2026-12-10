// QuickTurno agenda (server only): one entry per paid CMC booking, same signed-webhook contract as Cabo Walk-In Clinic.
// Env: TURNO_WEBHOOK_URL, WEB_PAYMENT_SECRET (sent as x-webhook-secret), TURNO_ORG_SLUG (CMC's organization in QuickTurno).
// All three are required: there is no default organization, so a missing slug never files CMC bookings under another brand.
// Stripe test-mode payments are not forwarded (keeps test entries out of the real agenda) unless TURNO_ALLOW_TEST=1.
// Sent: folio, generic service, slot, zone, amounts and the customer's contact as Stripe holds it. Never notes, symptoms,
// drip names or anything clinical (none of it is in Stripe either).
import { PAYABLE, isPayable, zoneLabel } from "@/lib/booking";
import type { StripeObj } from "@/lib/stripe-events";

export const turnoConfigured = () => !!(process.env.TURNO_WEBHOOK_URL && process.env.WEB_PAYMENT_SECRET && process.env.TURNO_ORG_SLUG);

/** Only real payments go to the agenda; test payments only when TURNO_ALLOW_TEST=1 (a QuickTurno test organization). */
export const turnoAccepts = (o: StripeObj) => o.livemode === true || process.env.TURNO_ALLOW_TEST === "1";

const serviceName = (m: Record<string, string>) =>
  m.kind === "iv" && m.service === "iv" ? "Mobile IV therapy (at the client's location)" : m.service === "iv-clinic" ? "IV therapy in clinic" : isPayable(m.service ?? "") ? PAYABLE[m.service as keyof typeof PAYABLE].name : "Health service";

export function turnoPayload(o: StripeObj, org: string) {
  const m = o.metadata ?? {};
  const [date = "", time = ""] = (m.appt ?? "").split(" ");
  const tip = Number(m.tip_usd) > 0 ? Number(m.tip_usd) : 0;
  const total = (o.amount_total ?? 0) / 100;
  const cd = o.customer_details ?? {};
  return {
    org_slug: org,
    source: "cmcpharmacycabo",
    payment_ref: o.payment_intent || o.id || "",
    folio: m.folio || "",
    service_name: serviceName(m),
    customer_name: cd.name || "",
    customer_phone: cd.phone || "",
    customer_email: cd.email || o.customer_email || "",
    booking_date: date,
    booking_time: time === "ASAP" ? "as soon as possible" : time,
    location: zoneLabel(m.zone ?? ""),
    notes: [m.folio ? `CMC folio ${m.folio}` : "", Number(m.people) > 1 ? `${m.people} people` : ""].filter(Boolean).join(" · "),
    currency: o.currency || "usd",
    paid_amount: Math.round((total - tip) * 100) / 100,
    tip_amount: tip,
    total_amount: total,
    stripe_url: o.payment_intent ? `https://dashboard.stripe.com/payments/${o.payment_intent}` : "",
    lang: m.lang === "es" ? "es" : "en",
  };
}

/** true only when QuickTurno accepted the entry. Logs carry no personal data. */
export async function forwardToTurno(o: StripeObj): Promise<boolean> {
  const url = process.env.TURNO_WEBHOOK_URL, secret = process.env.WEB_PAYMENT_SECRET, org = process.env.TURNO_ORG_SLUG;
  if (!url || !secret || !org) return false;
  const body = turnoPayload(o, org);
  try {
    const r = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-webhook-secret": secret, "Idempotency-Key": `cmc-turno-${body.payment_ref}` },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) console.error("turno forward failed", r.status);
    return r.ok;
  } catch {
    console.error("turno forward failed: network");
    return false;
  }
}
