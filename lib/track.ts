// Conversion events for GA4 (owner request 2026-12-07). Health privacy: only the parameters below ever leave the
// browser. Never names, phones, emails, addresses, symptoms, notes, medicines, search terms or drip names.
// service = a generic service id (home-visit, video, clinic-visit, iv, iv-clinic, pharmacy, lab, imaging),
// zone = csl | sjd | corridor, modality = mobile | clinic, value = list price in USD, transaction_id = folio.
export type TrackEvent = "begin_booking" | "booking_request_sent" | "begin_checkout" | "medical_payment_confirmed" | "pharmacy_request_sent";
export type TrackParams = { service?: string; zone?: string; modality?: string; value?: number; transaction_id?: string };

const RULES: Record<string, RegExp> = {
  service: /^(home-visit|video|clinic-visit|iv|iv-clinic|pharmacy|lab|imaging)$/,
  zone: /^(csl|sjd|corridor)$/,
  modality: /^(mobile|clinic)$/,
  transaction_id: /^CMC-([A-Z0-9]{6,12}|\d{6}-[A-Z2-9]{4})$/,
};

/** Keeps only allow-listed, well-formed values (anything else is dropped, never sent). */
export function cleanParams(p: Record<string, unknown>): Record<string, string | number> {
  const out: Record<string, string | number> = {};
  for (const [k, v] of Object.entries(p)) {
    if (v == null || v === "") continue;
    if (k === "value") {
      const n = Number(v);
      if (Number.isFinite(n) && n >= 0) { out.value = n; out.currency = "USD"; }
      continue;
    }
    if (RULES[k]?.test(String(v))) out[k] = String(v);
  }
  return out;
}

declare global {
  interface Window { gtag?: (...args: unknown[]) => void }
}

export function track(event: TrackEvent, p: TrackParams = {}) {
  try {
    const path = location.pathname.startsWith("/product/") ? "/product/" : location.pathname;
    window.gtag?.("event", event, { ...cleanParams(p), page_path: path });
  } catch { /* analytics must never break a booking */ }
}

/** Fires once per key in this tab (a success page reloaded or reopened does not count twice). */
export function trackOnce(key: string, event: TrackEvent, p: TrackParams = {}) {
  try {
    if (sessionStorage.getItem(`trk:${key}`)) return;
    sessionStorage.setItem(`trk:${key}`, "1");
  } catch { /* storage blocked: send anyway */ }
  track(event, p);
}
