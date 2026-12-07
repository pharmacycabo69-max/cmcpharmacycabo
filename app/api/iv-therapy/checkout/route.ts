import { NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { getDrip, IV } from "@/lib/ivtherapy";
import { newFolio, readBooking, tipCents, validBooking } from "@/lib/pay";

/**
 * POST /api/iv-therapy/checkout — direct pay (owner, 2026-12-07).
 * 1. Validates the booking and re-reads the price from lib/ivtherapy.ts (the browser never sends an amount).
 * 2. Emails the full request to the team (Resend). If that fails, nothing is charged and the client is sent to WhatsApp.
 * 3. Opens a Stripe Checkout for the full price plus the optional tip. Stripe only gets a folio, brand, type and
 *    amounts: never the drip name, notes, symptoms or location. 100% refund if we cannot attend.
 */
// back to the drip's own booking modal (#book-<id>), which restores what the client typed (BookingWizard)
const back = (req: Request, error: string, drip = "") => NextResponse.redirect(new URL(`/iv-therapy?error=${error}${drip ? `#book-${drip}` : "#drips"}`, req.url), 303);

async function notifyTeam(subject: string, text: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY, to = process.env.NOTIFY_EMAIL;
  if (!key || !to) return false;
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.NOTIFY_FROM || "Bookings <onboarding@resend.dev>", to: to.split(",").map((x) => x.trim()).filter(Boolean), subject, text }),
    });
    return r.ok;
  } catch { return false; }
}

export async function POST(req: Request) {
  let fd: FormData;
  try { fd = await req.formData(); } catch { return back(req, "invalid"); }
  const b = readBooking(fd);
  const drip = getDrip(b.drip);
  if (!drip || !validBooking(b)) return back(req, "invalid");
  const stripe = getStripe();
  if (!stripe || !process.env.RESEND_API_KEY || !process.env.NOTIFY_EMAIL) return back(req, "config", drip.id);

  const folio = newFolio();
  const priceC = Math.round(drip.priceUsd * 100 * IV.payShare);
  const tipC = tipCents(priceC, b.tip, b.tipUsd);
  const when = `${b.date} ${b.time === "ASAP" ? "as soon as possible" : b.time} (Cabo time)`;
  const lines = [
    `Folio: ${folio}`, `Service: ${drip.name} ($${drip.priceUsd} USD)`, `When: ${when}`,
    `Customer: ${b.name}`, `Phone: ${b.phone}`, `Email: ${b.email}`, `Location: ${b.loc}`,
    b.notes ? `Notes: ${b.notes}` : "", tipC ? `Tip offered: $${(tipC / 100).toFixed(2)}` : "",
    "The client is being sent to pay in full now. A separate email confirms the payment.",
  ].filter(Boolean);
  const sent = await notifyTeam(`CMC IV booking ${folio}: ${b.date} — pending payment`, lines.join("\n"));
  if (!sent) return back(req, "notify", drip.id);

  const origin = new URL(req.url).origin;
  const line = (name: string, cents: number) => ({ quantity: 1, price_data: { currency: "usd", unit_amount: cents, product_data: { name } } });
  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: b.email, // already typed in the wizard: Stripe does not ask again
      line_items: [line("Health service booking — CMC Pharmacy Cabo", priceC), ...(tipC ? [line("Tip for the care team (optional)", tipC)] : [])],
      metadata: { folio, brand: "cmc", kind: "iv", service_usd: (priceC / 100).toFixed(2), tip_usd: (tipC / 100).toFixed(2) },
      payment_intent_data: { description: `Health service booking ${folio}`, metadata: { folio, brand: "cmc" } },
      success_url: `${origin}/iv-therapy/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/iv-therapy?cancelled=1#book-${drip.id}`,
    }, { idempotencyKey: `cmc-${folio}` });
    if (!session.url) return back(req, "stripe", drip.id);
    return NextResponse.redirect(session.url, 303);
  } catch (e) {
    console.error("stripe checkout failed", (e as Error).message);
    return back(req, "stripe", drip.id);
  }
}
