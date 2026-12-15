// Conversion events for GA4 (owner request 2026-12-07). Health privacy: only the parameters below ever leave the
// browser. Never names, phones, emails, addresses, symptoms, notes, medicines or search terms.
// Catalog browsing (owner, 2026-12-10): iv_filter carries the filter code and iv_view the drip id. They never carry a
// folio, a payment, an area or a place. Do not import these two events into ad platforms.
// service = a generic service id (home-visit, video, clinic-visit, iv, iv-clinic, pharmacy, lab, imaging),
// zone = csl | sjd | corridor, modality = mobile | clinic, value = list price in USD, transaction_id = folio.
export type TrackEvent = "iv_filter" | "iv_view" | "begin_booking" | "booking_request_sent" | "begin_checkout" | "medical_payment_confirmed" | "pharmacy_request_sent"
  // Seasonal campaigns (lib/campaigns): only the campaign id, never a product, code typed, name or contact
  | "seasonal_banner_view" | "seasonal_banner_click" | "coupon_copy" | "holiday_deal_click" | "seasonal_campaign_conversion";
export type TrackParams = { need?: string; item?: string; service?: string; zone?: string; modality?: string; value?: number; transaction_id?: string; campaign?: string; placement?: string };

const RULES: Record<string, RegExp> = {
  need: /^(flight|workout|nightout|wellness|glutathione)$/,
  item: /^[a-z][a-z-]{2,30}$/,
  service: /^(home-visit|video|clinic-visit|iv|iv-clinic|pharmacy|lab|imaging)$/,
  zone: /^(csl|sjd|corridor)$/,
  modality: /^(mobile|clinic)$/,
  campaign: /^[a-z0-9-]{3,40}$/,
  placement: /^(bar|home|pharmacy|shop|product)$/,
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
    const params = { ...cleanParams(p), page_path: path };
    // A confirmation page can be ready before the Analytics script: wait for it (up to 15 s) instead of losing the event
    const send = (left: number) => {
      if (window.gtag) window.gtag("event", event, params);
      else if (left > 0) setTimeout(() => send(left - 1), 250);
    };
    send(60);
  } catch { /* analytics must never break a booking */ }
}

/** Fires once per key: in this tab, or in this browser for a payment (reloaded, or reopened in another tab, it does not count twice). */
export function trackOnce(key: string, event: TrackEvent, p: TrackParams = {}) {
  try {
    const store = event === "medical_payment_confirmed" ? localStorage : sessionStorage;
    if (store.getItem(`trk:${key}`)) return;
    store.setItem(`trk:${key}`, "1");
  } catch { /* storage blocked: send anyway */ }
  track(event, p);
}
