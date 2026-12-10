// Direct pay for IV therapy (owner, 2026-12-07): full price by card at booking + optional tip, 100% refund
// if we cannot attend. Server-only helpers; the browser never decides an amount.
import crypto from "node:crypto";
import { IV_ONLINE_PEOPLE, getDrip, isIvModality, ivPrice, type IvDrip, type IvModality } from "@/lib/ivtherapy";
import { PLACES, ZONES } from "@/lib/booking";

export const TIP_PERCENTS = [0, 10, 15, 20] as const;
export const DEFAULT_TIP = 15;

/** Tip in cents from the catalog price: 0/10/15/20 % or a custom USD amount capped at the service price. */
export function tipCents(priceCents: number, tip?: string | null, tipUsd?: string | null): number {
  if (tipUsd != null && tipUsd !== "") {
    const v = Math.round(Number(tipUsd) * 100);
    return Number.isFinite(v) && v > 0 ? Math.min(v, priceCents) : 0;
  }
  const p = Number(tip);
  if (!(TIP_PERCENTS as readonly number[]).includes(p)) return 0;
  return Math.round((priceCents * p) / 100);
}

export function newFolio(): string {
  return "CMC-" + crypto.randomBytes(4).toString("hex").toUpperCase();
}

/** Each form render carries a random nonce: the same submit (double tap, back + resubmit) maps to the same folio,
 *  so the team email (Resend Idempotency-Key) and the Stripe session (idempotencyKey) are created once. */
export const NONCE_RE = /^[A-Za-z0-9_-]{16,64}$/;
export function folioFromNonce(nonce: string): string {
  if (!NONCE_RE.test(nonce)) return newFolio();
  return "CMC-" + crypto.createHash("sha256").update("cmc-folio:" + nonce).digest("hex").slice(0, 8).toUpperCase();
}

/** Short stable digest for idempotency keys: they change only when the submitted details change. */
export const digest = (...parts: unknown[]) => crypto.createHash("sha256").update(JSON.stringify(parts)).digest("hex").slice(0, 16);

export type Booking = {
  drip: string; mod: IvModality; zone: string; place: string; date: string; time: string;
  name: string; phone: string; email: string; loc: string; notes: string; tip: string; tipUsd: string; nonce: string;
  /** People on this booking (list price each). Groups of 3+ are not booked online. */
  people?: number;
  /** Second person's drip, when it is not the same one. */
  drip2?: string;
};

export function readBooking(fd: FormData): Booking {
  const s = (k: string, max = 200) => String(fd.get(k) ?? "").trim().slice(0, max);
  const mod = s("mod", 10);
  return {
    drip: s("drip", 60), mod: isIvModality(mod) ? mod : "mobile", zone: s("zone", 20), place: s("place", 20),
    date: s("date", 10), time: s("time", 5), name: s("name"), phone: s("phone", 40), email: s("email"),
    loc: s("loc", 300), notes: s("notes", 1000), tip: s("tip", 3), tipUsd: s("tip_usd", 10), nonce: s("nonce", 64),
    ...(s("drip2", 60) && s("drip2", 60) !== s("drip", 60) ? { drip2: s("drip2", 60) } : {}),
    people: s("people", 3) === "" ? 1 : Number(s("people", 3)),
  };
}

const zoneOk = (z: string) => ZONES.some((x) => x.id === z);
const placeOk = (p: string) => PLACES.some((x) => x.id === p);

export function validBooking(b: Booking): boolean {
  const where = b.mod === "clinic" ? true : zoneOk(b.zone) && placeOk(b.place) && !!b.loc;
  const n = b.people ?? 1;
  if (!Number.isInteger(n) || n < 1 || n > (b.mod === "mobile" ? IV_ONLINE_PEOPLE : 1)) return false;
  if (b.drip2 && (n !== 2 || !getDrip(b.drip2))) return false;
  return !!getDrip(b.drip) && /^\d{4}-\d{2}-\d{2}$/.test(b.date) && /^(ASAP|\d{2}:00)$/.test(b.time)
    && !!b.name && b.phone.replace(/\D/g, "").length >= 7 && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(b.email) && where;
}

/** Server-side price in cents of each drip on a booking, one line per different drip. */
export function bookingLines(b: Pick<Booking, "drip" | "drip2" | "mod" | "people">, payShare = 1): { drip: IvDrip; cents: number; n: number }[] {
  const line = (id: string, n: number) => { const d = getDrip(id); return d ? [{ drip: d, cents: Math.round(ivPrice(d, b.mod) * 100 * payShare), n }] : []; };
  return b.drip2 ? [...line(b.drip, 1), ...line(b.drip2, 1)] : line(b.drip, b.people ?? 1);
}

/** Server-side service price in cents for a booking (the browser never sends an amount). */
export const bookingPriceCents = (b: Pick<Booking, "drip" | "drip2" | "mod" | "people">, payShare = 1): number =>
  bookingLines(b, payShare).reduce((s, l) => s + l.cents * l.n, 0);
