// How the visit started (organic search, ads, Maps…), so paid bookings can be counted by channel.
// Only a channel label ever leaves the browser: never the search words, the full referrer or click ids.
// Kept in sessionStorage for this tab (survives the round trip to Stripe) and sent with a booking:
// the team email and Stripe metadata show e.g. "organic/google".
const KEY = "cmc_src";
const ENTRY = "cmc_entry";
export const SOURCE_RE = /^(?:(?:organic|ai|ads)\/[a-z]{2,12}|maps|campaign|referral|direct)$/;

const ENGINES: [RegExp, string][] = [
  [/(^|\.)google\.[a-z.]+$/, "google"], [/(^|\.)bing\.com$/, "bing"], [/(^|\.)duckduckgo\.com$/, "duckduckgo"],
  [/(^|\.)search\.yahoo\.com$/, "yahoo"], [/(^|\.)ecosia\.org$/, "ecosia"], [/(^|\.)search\.brave\.com$/, "brave"],
];
const ASSISTANTS: [RegExp, string][] = [
  [/(^|\.)chatgpt\.com$/, "chatgpt"], [/(^|\.)perplexity\.ai$/, "perplexity"], [/^gemini\.google\.com$/, "gemini"],
  [/^copilot\.microsoft\.com$/, "copilot"], [/(^|\.)claude\.ai$/, "claude"],
];

/** Channel label from the landing URL and the referrer. */
export function classifySource(search: string, referrer: string, host: string): string {
  const q = new URLSearchParams(search);
  const us = (q.get("utm_source") ?? "").toLowerCase(), um = (q.get("utm_medium") ?? "").toLowerCase();
  if (q.has("gclid") || q.has("gbraid") || q.has("wbraid")) return "ads/google";
  if (q.has("msclkid")) return "ads/bing";
  if (/gbp|gmb|google.?business|maps/.test(us)) return "maps";
  if (/cpc|ppc|paid/.test(um)) return /google/.test(us) ? "ads/google" : /bing|microsoft/.test(us) ? "ads/bing" : "campaign";
  let h = "";
  try { h = referrer ? new URL(referrer).hostname.toLowerCase() : ""; } catch { /* malformed referrer */ }
  const ai = ASSISTANTS.find(([re]) => re.test(h) || re.test(us));
  if (ai) return `ai/${ai[1]}`;
  if (us) return "campaign";
  if (!h || h === host.toLowerCase()) return "direct";
  if (/^maps\.google\./.test(h)) return "maps";
  const en = ENGINES.find(([re]) => re.test(h));
  return en ? `organic/${en[1]}` : "referral";
}

/** Kind of page where the visit started (never the page itself): tells apart pharmacy visitors who book a doctor or an IV. */
export const ENTRY_RE = /^(?:home|pharmacy|doctor|iv|other)$/;
export function classifyEntry(path: string): string {
  if (path === "/" || path === "/es") return "home";
  if (/iv-therapy|sueros-a-domicilio/.test(path)) return "iv";
  if (/doctor|medico-a-domicilio|consulta-medica/.test(path)) return "doctor";
  if (/^\/(?:shop|request|product|price-list|delivery-areas|locations)(?:[/-]|$)|pharmacy|farmacia/.test(path)) return "pharmacy";
  return "other";
}

/** Remembers the first channel and the first kind of page of this tab. */
export function rememberSource() {
  try {
    if (!sessionStorage.getItem(ENTRY)) sessionStorage.setItem(ENTRY, classifyEntry(location.pathname));
    if (!sessionStorage.getItem(KEY)) sessionStorage.setItem(KEY, classifySource(location.search, document.referrer, location.hostname));
  } catch { /* storage blocked: the booking goes without a channel */ }
}

export function visitSource(): string {
  try { const v = sessionStorage.getItem(KEY) ?? ""; return SOURCE_RE.test(v) ? v : ""; } catch { return ""; }
}

export function visitEntry(): string {
  try { const v = sessionStorage.getItem(ENTRY) ?? ""; return ENTRY_RE.test(v) ? v : ""; } catch { return ""; }
}

/** Server side: only a known label is stored. */
export const cleanEntry = (v: unknown) => (typeof v === "string" && ENTRY_RE.test(v) ? v : "");
export const cleanSource = (v: unknown) => (typeof v === "string" && SOURCE_RE.test(v) ? v : "");
