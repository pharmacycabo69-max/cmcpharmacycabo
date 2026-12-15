/**
 * Owner decision, 14 Dec 2026: 10% off pharmacy orders until 31 Dec 2026 (Los Cabos time). Pharmacy only: doctor
 * and IV prices and everything charged online through Stripe stay the same. The pharmacist applies it to the
 * total confirmed with the client; the site only announces it and tells the team in the request.
 * After the end date it switches itself off (client-side, so static pages never keep showing it).
 */
export const PHARMACY_PROMO = { pct: 10, until: "2026-12-31T23:59:59-07:00" } as const;

export const promoActive = (now: number = Date.now()) => now <= Date.parse(PHARMACY_PROMO.until);

/** Text for the team (request email and WhatsApp message): which discount the client saw. */
export const promoNote = (now: number = Date.now()) =>
  promoActive(now) ? `Promo: ${PHARMACY_PROMO.pct}% off pharmacy (until Dec 31) — apply to the confirmed total` : "";
