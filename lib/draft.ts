// Booking drafts kept only in this browser tab (sessionStorage) so back/forward, a cancelled Stripe payment or a
// checkout error never lose the service, price, modality, area or details. Cleared on the confirmation pages.
const MAX_AGE_MS = 6 * 3600 * 1000;

export function loadDraft<T>(key: string): T | null {
  try {
    const v = JSON.parse(sessionStorage.getItem(key) || "null");
    if (!v || typeof v.at !== "number" || Date.now() - v.at > MAX_AGE_MS) return null;
    return v.d as T;
  } catch { return null; } // storage blocked: the client starts again
}

export function saveDraft<T>(key: string, d: T) {
  try { sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), d })); } catch { /* not needed to book */ }
}

/** Notice for a client sent back by the server (?cancelled=1 or ?error=<code>). */
export function returnNotice(): { kind: "" | "cancelled" | "error"; code: string } {
  const q = new URLSearchParams(location.search);
  if (q.get("cancelled")) return { kind: "cancelled", code: "cancelled" };
  const e = q.get("error");
  return e ? { kind: "error", code: e } : { kind: "", code: "" };
}
