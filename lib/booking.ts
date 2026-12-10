// Online booking catalog shared by the doctor and IV flows. Prices come from lib/team.ts and lib/ivtherapy.ts,
// never from the browser. No patient data lives here.
import { MEDICAL_PRICES } from "@/lib/team";

/** Areas we serve at the client's location (owner data: Cabo San Lucas, San José del Cabo and the Corridor). */
export const ZONES = [
  { id: "csl", label: "Cabo San Lucas", es: "Cabo San Lucas" },
  { id: "sjd", label: "San José del Cabo", es: "San José del Cabo" },
  { id: "corridor", label: "Tourist Corridor", es: "Corredor Turístico" },
] as const;
export type ZoneId = (typeof ZONES)[number]["id"];
export const zoneLabel = (id: string) => ZONES.find((z) => z.id === id)?.label ?? "";

/** Where the visit happens when it is at the client's location. */
export const PLACES = [
  { id: "hotel", label: "Hotel or resort" },
  { id: "villa", label: "Villa or vacation rental" },
  { id: "home", label: "Home" },
] as const;
export type PlaceId = (typeof PLACES)[number]["id"];
export const placeLabel = (id: string) => PLACES.find((p) => p.id === id)?.label ?? "";

/**
 * Doctor services. Hotel/home and clinic visits are paid 100% by card when booking (direct pay, owner 2026-12-08, same as
 * Cabo Walk-In Clinic); the team then confirms the doctor and the exact time, and refunds 100% if we cannot attend.
 * Video consultations are paid the same way once videoPaymentsEnabled() is on; until then they are a request, nothing charged.
 */
export const DOCTOR_SERVICES = {
  "home-visit": { name: "Doctor visit at your hotel, villa or home", short: "Hotel or home visit", priceUsd: MEDICAL_PRICES.hotel, atClient: true },
  video: { name: "Video consultation", short: "Video consultation", priceUsd: MEDICAL_PRICES.video, atClient: false },
  "clinic-visit": { name: "Clinic visit (Cabo Walk-In Clinic, Centro, Cabo San Lucas)", short: "Clinic visit", priceUsd: MEDICAL_PRICES.clinic, atClient: false },
} as const;
export type DoctorServiceId = keyof typeof DOCTOR_SERVICES;
export const isDoctorService = (id: string): id is DoctorServiceId => Object.hasOwn(DOCTOR_SERVICES, id);

/**
 * Services that can be paid through a payment link. Quoted services (lab tests, imaging) take the amount the team
 * approved when it creates the link. Video consultations stay off until Stripe confirms telemedicine is allowed
 * on the account (Stripe Mexico lists telemedicine as a restricted business): env CMC_PAY_VIDEO=1.
 */
export const PAYABLE = {
  "home-visit": { name: DOCTOR_SERVICES["home-visit"].name, fixedUsd: MEDICAL_PRICES.hotel },
  "clinic-visit": { name: DOCTOR_SERVICES["clinic-visit"].name, fixedUsd: MEDICAL_PRICES.clinic },
  video: { name: DOCTOR_SERVICES.video.name, fixedUsd: MEDICAL_PRICES.video },
  // IV in clinic (owner prices: IV $129, Multivitamin $154, NAD+ $279): requested online, paid by link once the time is set
  "iv-clinic": { name: "IV therapy in clinic", fixedUsd: 0, allowedUsd: [129, 154, 279] },
  lab: { name: "Laboratory tests (approved quote)", fixedUsd: 0 },
  imaging: { name: "X-ray / imaging (approved quote)", fixedUsd: 0 },
} as const;
export type PayableId = keyof typeof PAYABLE;
export const isPayable = (id: string): id is PayableId => Object.hasOwn(PAYABLE, id);
/** Fixed-price services are charged exactly their list price, IV in clinic only its list prices, quotes $1–$5,000. */
export function payableAmountOk(s: PayableId, cents: number): boolean {
  const p: { fixedUsd: number; allowedUsd?: readonly number[] } = PAYABLE[s];
  if (p.fixedUsd) return cents === p.fixedUsd * 100;
  if (p.allowedUsd) return p.allowedUsd.some((u) => u * 100 === cents);
  return Number.isInteger(cents) && cents >= 100 && cents <= 500000;
}
/** Generic kind for Stripe metadata (no clinical detail). */
export const payKind = (s: PayableId) => (s === "iv-clinic" ? "iv" : s === "lab" || s === "imaging" ? "quote" : "doctor");
/** Server only. On with CMC_PAY_VIDEO=1 (owner, after Stripe's written OK for telemedicine), or on a preview with Stripe test keys. */
export const videoPaymentsEnabled = () => process.env.CMC_PAY_VIDEO === "1"
  || (process.env.VERCEL_ENV === "preview" && /^(sk|rk)_test_/.test(process.env.STRIPE_SECRET_KEY ?? ""));
/** Services paid in full by card at booking (Stripe Checkout). Video only when its payments are on; quotes never. */
export const DIRECT_PAY = ["home-visit", "clinic-visit", "iv-clinic"] as const;
export const isDirectPay = (s: string, videoPay = false) => (DIRECT_PAY as readonly string[]).includes(s) || (s === "video" && videoPay);

/** First-visit start hours offered as preferences (Cabo time); the team confirms the exact time. */
export const PREFERRED_HOURS = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21];
export const TIMEZONE = "America/Mazatlan";
export const MAX_DAYS = 90;
