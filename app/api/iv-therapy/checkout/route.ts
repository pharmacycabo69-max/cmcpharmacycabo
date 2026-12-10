import { NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { getDrip, ivPrice, IV } from "@/lib/ivtherapy";
import { bookingPriceCents, digest, folioFromNonce, readBooking, tipCents, validBooking } from "@/lib/pay";
import { placeLabel, zoneLabel } from "@/lib/booking";
import { notifyConfigured, notifyTeam } from "@/lib/notify";
import { asLang, ES_IV, type Lang } from "@/lib/lang";
import { cleanEntry, cleanSource } from "@/lib/source";

/**
 * POST /api/iv-therapy/checkout — direct pay (owner, 2026-12-07) for drips at the client's location.
 * 1. Validates the booking and re-reads the price from lib/ivtherapy.ts (the browser never sends an amount).
 * 2. Emails the full request to the team (Resend). If that fails, nothing is charged and the client can retry or use WhatsApp.
 * 3. Opens a Stripe Checkout for the full price plus the optional tip. Stripe only gets a folio, brand, type and
 *    amounts: never the drip name, notes, symptoms or location. 100% refund if we cannot attend.
 * The folio comes from the form's nonce: a double tap or a resubmit reuses the same email and the same Stripe session.
 * In-clinic drips are not paid here: they go to /api/book/request (the team confirms the time, then sends a pay link).
 */
// back to the drip's own booking modal (#book-<id>), which restores what the client typed (BookingWizard)
const page = (lang: Lang) => (lang === "es" ? ES_IV : "/iv-therapy");
const back = (req: Request, error: string, drip = "", lang: Lang = "en") => NextResponse.redirect(new URL(`${page(lang)}?error=${error}${drip ? `#book-${drip}` : "#drips"}`, req.url), 303);

export async function POST(req: Request) {
  let fd: FormData;
  try { fd = await req.formData(); } catch { return back(req, "invalid"); }
  const lang = asLang(fd.get("lang"));
  const b = readBooking(fd);
  const drip = getDrip(b.drip);
  if (!drip || !validBooking(b) || b.mod !== "mobile") return back(req, "invalid", drip?.id, lang);
  const stripe = getStripe();
  if (!stripe || !notifyConfigured()) return back(req, "config", drip.id, lang);

  const folio = folioFromNonce(b.nonce);
  const priceC = bookingPriceCents(b, IV.payShare);
  const tipC = tipCents(priceC, b.tip, b.tipUsd);
  const people = b.people ?? 1;
  const src = cleanSource(fd.get("src")), entry = cleanEntry(fd.get("entry")), es = lang === "es";
  const when = `${b.date} ${b.time === "ASAP" ? "as soon as possible" : b.time} (Cabo time)`;
  const lines = [
    `Folio: ${folio}`, `Service: ${drip.name} — at the client's location ($${ivPrice(drip, "mobile")} USD${people > 1 ? ` × ${people} people` : ""})`, `When: ${when}`,
    `Area: ${zoneLabel(b.zone)} · ${placeLabel(b.place)}`, `Address / hotel and room: ${b.loc}`,
    `Customer: ${b.name}`, `Phone: ${b.phone}`, `Email: ${b.email}`,
    b.notes ? `Notes: ${b.notes}` : "", tipC ? `Tip offered: $${(tipC / 100).toFixed(2)}` : "", src ? `Came from: ${src}` : "", entry ? `First page: ${entry}` : "", es ? "Language: Spanish (reply in Spanish)" : "",
    "Status: request received — the client is being sent to pay in full now. A separate email confirms the payment.",
    "Next: confirm nurse, time and access (front desk / gate) with the client on WhatsApp.",
  ].filter(Boolean);
  const sent = await notifyTeam(`CMC IV booking ${folio}: ${b.date} — pending payment`, lines.join("\n"), `iv-request-${folio}-${digest(lines)}`);
  if (!sent) return back(req, "notify", drip.id, lang);

  const origin = new URL(req.url).origin;
  const line = (name: string, cents: number, quantity = 1) => ({ quantity, price_data: { currency: "usd", unit_amount: cents, product_data: { name } } });
  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: b.email, // already typed in the wizard: Stripe does not ask again
      line_items: [line(es ? "Reserva de servicio de salud — CMC Pharmacy Cabo" : "Health service booking — CMC Pharmacy Cabo", priceC / people, people), ...(tipC ? [line(es ? "Propina para el equipo (opcional)" : "Tip for the care team (optional)", tipC)] : [])],
      ...(es ? { locale: "es-419" as const } : {}),
      metadata: { folio, brand: "cmc", kind: "iv", service: "iv", zone: b.zone, appt: `${b.date} ${b.time}`, service_usd: (priceC / 100).toFixed(2), tip_usd: (tipC / 100).toFixed(2), people: String(people), ...(src ? { src } : {}), ...(entry ? { entry } : {}), ...(es ? { lang: "es" } : {}) },
      payment_intent_data: { description: `Health service booking ${folio}`, metadata: { folio, brand: "cmc" } },
      success_url: `${origin}/iv-therapy/success?session_id={CHECKOUT_SESSION_ID}${es ? "&lang=es" : ""}`,
      cancel_url: `${origin}${page(lang)}?cancelled=1#book-${drip.id}`,
    }, { idempotencyKey: `cmc-${folio}-${digest(b.email, priceC, tipC, b.zone, b.date, b.time, lang)}` });
    if (!session.url) return back(req, "stripe", drip.id, lang);
    return NextResponse.redirect(session.url, 303);
  } catch (e) {
    console.error("stripe checkout failed", (e as Error).message);
    return back(req, "stripe", drip.id, lang);
  }
}
