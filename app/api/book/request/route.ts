import { NextResponse } from "next/server";
import { DOCTOR_SERVICES, isDirectPay, isDoctorService, PLACES, placeLabel, videoPaymentsEnabled, ZONES, zoneLabel } from "@/lib/booking";
import { ivCancelUrl, ivReturn } from "@/lib/ivreturn";
import { getDrip, ivPrice } from "@/lib/ivtherapy";
import { digest, folioFromNonce } from "@/lib/pay";
import { notifyConfigured, notifyTeam } from "@/lib/notify";
import { asLang, ES_CONSULT, ES_DOCTOR } from "@/lib/lang";
import { cleanEntry, cleanSource } from "@/lib/source";
import { getStripe } from "@/lib/stripe";

/**
 * POST /api/book/request — doctor and in-clinic IV bookings.
 * Direct pay (owner, 2026-12-08, same as Cabo Walk-In Clinic): doctor at the hotel/villa/home, clinic visit and IV in
 * clinic are paid 100% by card when booking. The route re-reads the price from the catalog (the browser never sends an
 * amount), emails the request to the team, then opens Stripe Checkout. The Stripe webhook already connected to the
 * account records the payment. Stripe gets only folio, brand, generic type and amounts: never notes, symptoms or address.
 * If we cannot attend, we refund 100%.
 * Video consultations are paid the same way when videoPaymentsEnabled() is on (telemedicine needs Stripe's approval first);
 * until then they stay a request, nothing charged.
 * A double tap or resubmit (same nonce) gives the same folio, one email and the same Stripe session.
 */
const PAGES = new Set(["/hotel-doctor-cabo", "/doctor-consultation", ES_DOCTOR, ES_CONSULT]);

export async function POST(req: Request) {
  let fd: FormData;
  try { fd = await req.formData(); } catch { return NextResponse.redirect(new URL("/doctor-consultation?error=invalid", req.url), 303); }
  const s = (k: string, max = 200) => String(fd.get(k) ?? "").trim().slice(0, max);
  const service = s("service", 20), dripId = s("drip", 60);
  const iv = service === "iv-clinic" ? ivReturn(fd.get("from"), fd.get("open"), getDrip(dripId)?.id, asLang(fd.get("lang"))) : null;
  const from = iv ? iv.page : PAGES.has(s("from", 40)) ? s("from", 40) : "/doctor-consultation";
  const hash = iv ? iv.hash : `#book-${service}`;
  const zone = s("zone", 20), place = s("place", 20);
  const date = s("date", 10), time = s("time", 5), name = s("name"), phone = s("phone", 40), email = s("email");
  const loc = s("loc", 300), notes = s("notes", 1000), nonce = s("nonce", 64);
  const back = (code: string) => NextResponse.redirect(new URL(`${from}?error=${code}${hash}`, req.url), 303);

  const drip = service === "iv-clinic" ? getDrip(dripId) : undefined;
  const doctor = isDoctorService(service) ? DOCTOR_SERVICES[service] : undefined;
  if (!doctor && !drip) return back("invalid");
  const atClient = !!doctor?.atClient;
  const okZone = ZONES.some((z) => z.id === zone), okPlace = PLACES.some((p) => p.id === place);
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(date) && /^(ASAP|\d{2}:00)$/.test(time) && !!name
    && phone.replace(/\D/g, "").length >= 7 && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)
    && (!atClient || (okZone && okPlace && !!loc)) && (!zone || okZone);
  if (!valid) return back("invalid");
  const direct = isDirectPay(service, videoPaymentsEnabled());
  const stripe = direct ? getStripe() : null;
  if (!notifyConfigured() || (direct && !stripe)) return back("config");

  const src = cleanSource(fd.get("src")), entry = cleanEntry(fd.get("entry")), es = asLang(fd.get("lang")) === "es";
  const folio = folioFromNonce(nonce);
  const title = doctor ? doctor.name : `IV therapy in clinic — ${drip!.name}`;
  const price = doctor ? doctor.priceUsd : ivPrice(drip!, "clinic");
  const when = `${date} ${time === "ASAP" ? "as soon as possible" : time} (Cabo time, preferred)`;
  const lines = [
    `Folio: ${folio}`, `Service: ${title} ($${price} USD)`, `Preferred: ${when}`,
    zone ? `Area: ${zoneLabel(zone)}${place ? ` · ${placeLabel(place)}` : ""}` : "", loc ? `Address / hotel and room: ${loc}` : "",
    `Customer: ${name}`, `Phone: ${phone}`, `Email: ${email}`, notes ? `Notes from the client: ${notes}` : "",
    src ? `Came from: ${src}` : "", entry ? `First page: ${entry}` : "", es ? "Language: Spanish (reply in Spanish)" : "",
    ...(direct
      ? ["Status: booking received — the client is being sent to pay 100% now. A separate email confirms the payment.",
        `Next: confirm ${doctor ? "the doctor" : "the nurse"}, the exact time${atClient ? " and access (front desk / gate)" : " and the clinic address"} with the client on WhatsApp. If we cannot attend, refund 100% in Stripe.`]
      : ["Status: REQUEST RECEIVED — nothing charged (video consultations are not paid online).",
        "Next: confirm the doctor and the time with the client on WhatsApp and agree how to pay."]),
  ].filter((l) => l !== "");
  const subject = direct ? `CMC booking ${folio}: ${service} — ${date} — pending payment` : `CMC booking request ${folio}: ${service} — ${date}`;
  const sent = await notifyTeam(subject, lines.join("\n"), `book-request-${folio}-${digest(lines)}`);
  if (!sent) return back("notify");

  if (!direct || !stripe) {
    const q = new URLSearchParams({ f: folio, s: service });
    if (zone) q.set("z", zone);
    if (es) q.set("lang", "es");
    return NextResponse.redirect(new URL(`/book/received?${q}`, req.url), 303);
  }

  const kind = drip ? "iv" : "doctor";
  const priceC = price * 100;
  const origin = new URL(req.url).origin;
  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: email, // already typed in the wizard: Stripe does not ask again
      line_items: [{ quantity: 1, price_data: { currency: "usd", unit_amount: priceC, product_data: { name: es ? "Reserva de servicio de salud — CMC Pharmacy Cabo" : "Health service booking — CMC Pharmacy Cabo" } } }],
      ...(es ? { locale: "es-419" as const } : {}),
      metadata: { folio, brand: "cmc", kind, service: drip ? "iv-clinic" : service, direct: "1", zone, appt: `${date} ${time}`, service_usd: price.toFixed(2), tip_usd: "0.00", ...(src ? { src } : {}), ...(entry ? { entry } : {}), ...(es ? { lang: "es" } : {}) },
      payment_intent_data: { description: `Health service booking ${folio}`, metadata: { folio, brand: "cmc" } },
      success_url: `${origin}/book/paid?session_id={CHECKOUT_SESSION_ID}${es ? "&lang=es" : ""}`,
      cancel_url: iv ? ivCancelUrl(origin, es ? "es" : "en") : `${origin}${from}?cancelled=1${hash}`,
    }, { idempotencyKey: `cmc-${folio}-${digest(email, priceC, service, zone, date, time, from)}` });
    if (!session.url) return back("stripe");
    return NextResponse.redirect(session.url, 303);
  } catch (e) {
    console.error("stripe checkout failed", (e as Error).message);
    return back("stripe");
  }
}
