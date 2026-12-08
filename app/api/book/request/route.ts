import { NextResponse } from "next/server";
import { DOCTOR_SERVICES, isDoctorService, PLACES, placeLabel, ZONES, zoneLabel } from "@/lib/booking";
import { getDrip, ivPrice } from "@/lib/ivtherapy";
import { digest, folioFromNonce } from "@/lib/pay";
import { notifyConfigured, notifyTeam } from "@/lib/notify";

/**
 * POST /api/book/request — booking request that needs the team to confirm availability first
 * (doctor at the hotel/villa/home, video consultation, clinic visit, IV therapy in clinic).
 * Nothing is charged here. The team gets the request by email with a folio; after confirming the doctor/nurse and
 * the time, it sends the client a secure link to pay 100% (/staff/pay-link → /pay). The appointment is confirmed
 * when that payment is received. A double tap or resubmit (same nonce) gives the same folio and one email.
 */
const PAGES = new Set(["/hotel-doctor-cabo", "/doctor-consultation", "/iv-therapy"]);

export async function POST(req: Request) {
  let fd: FormData;
  try { fd = await req.formData(); } catch { return NextResponse.redirect(new URL("/doctor-consultation?error=invalid", req.url), 303); }
  const s = (k: string, max = 200) => String(fd.get(k) ?? "").trim().slice(0, max);
  const from = PAGES.has(s("from", 40)) ? s("from", 40) : "/doctor-consultation";
  const service = s("service", 20), dripId = s("drip", 60), zone = s("zone", 20), place = s("place", 20);
  const date = s("date", 10), time = s("time", 5), name = s("name"), phone = s("phone", 40), email = s("email");
  const loc = s("loc", 300), notes = s("notes", 1000), nonce = s("nonce", 64);
  const hash = service === "iv-clinic" ? `#book-${dripId}` : `#book-${service}`;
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
  if (!notifyConfigured()) return back("config");

  const folio = folioFromNonce(nonce);
  const title = doctor ? doctor.name : `IV therapy in clinic — ${drip!.name}`;
  const price = doctor ? doctor.priceUsd : ivPrice(drip!, "clinic");
  const when = `${date} ${time === "ASAP" ? "as soon as possible" : time} (Cabo time, preferred)`;
  const lines = [
    `Folio: ${folio}`, `Service: ${title} ($${price} USD)`, `Preferred: ${when}`,
    zone ? `Area: ${zoneLabel(zone)}${place ? ` · ${placeLabel(place)}` : ""}` : "", loc ? `Address / hotel and room: ${loc}` : "",
    `Customer: ${name}`, `Phone: ${phone}`, `Email: ${email}`, notes ? `Notes from the client: ${notes}` : "",
    "", "Status: REQUEST RECEIVED — nothing charged.",
    "Next: 1) confirm doctor/nurse and time with the client on WhatsApp; 2) create the payment link at /staff/pay-link",
    `   (folio ${folio}, service ${service}, $${price}); 3) the appointment is confirmed when the payment email arrives.`,
  ].filter((l) => l !== "");
  const sent = await notifyTeam(`CMC booking request ${folio}: ${service} — ${date}`, lines.join("\n"), `book-request-${folio}-${digest(lines)}`);
  if (!sent) return back("notify");

  const q = new URLSearchParams({ f: folio, s: service });
  if (zone) q.set("z", zone);
  return NextResponse.redirect(new URL(`/book/received?${q}`, req.url), 303);
}
