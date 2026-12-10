// Catalog text arrives from the supplier import. These rules fix how it reads without touching the source files:
// product names in capital letters become readable, and sentences that promise something the pharmacy does not offer
// (24/7, same-day or one-hour delivery, always-free delivery) or that repeat on thousands of pages are dropped.

const UNIT = /^(mg|mcg|ml|g|gr|grs|kg|l|lt|cm|mm|mts|m|oz|ui|iu)$/i;
const NUM_UNIT = /^([0-9]+(?:[.,][0-9]+)?)(mg|mcg|ml|g|gr|grs|kg|l|lt|cm|mm|mts|m|oz|ui|iu)$/i;
const ACRONYMS = new Set(["SPF", "FPS", "UV", "UVA", "UVB", "NAD", "USB", "LED", "CBD", "DHA", "EPA", "MSM", "BCAA", "AB", "XR", "SR", "LA", "DM", "XL", "XXL", "II", "III", "IV", "HD", "PH", "CLA", "ZMA", "HMB", "PVC", "AA", "AAA"]);
const SMALL = new Set(["with", "without", "for", "of", "and", "in", "the", "to", "by", "on", "de", "con", "para", "y", "en"]);

/** "LOPERAMIDE 2 MG 12 TABLETS" → "Loperamide 2 mg 12 Tablets". Names that already use lowercase are left as they are. */
export function tidyName(name: string): string {
  if (name.length < 9 || /[a-zà-ÿ]/.test(name) || !/[A-Z]{4}/.test(name)) return name;
  let prevNumber = false, first = true;
  return name.split(/([\s/+(),&-]+)/).map((w) => {
    if (!w || /^[\s/+(),&-]+$/.test(w)) return w;
    const isFirst = first; first = false;
    const afterNumber = prevNumber;
    prevNumber = /^\d+(?:[.,]\d+)?$/.test(w);
    const nu = w.match(NUM_UNIT);
    if (nu) return nu[1] + nu[2].toLowerCase();
    if (afterNumber && UNIT.test(w)) return w.toLowerCase();
    if (ACRONYMS.has(w) || w.length === 1 || /\d/.test(w)) return w;
    const lower = w.toLowerCase();
    if (!isFirst && SMALL.has(lower)) return lower;
    return lower.charAt(0).toUpperCase() + lower.slice(1);
  }).join("");
}

const UNSUPPORTED = /24\s*\/\s*7|\bsame[- ]day\b|\bwithin the hour\b|\b(?:in|within|under)\s+\d+\s*(?:minutes|min)\b|\bfree\s+(?:hotel|condo|villa)\b[^.]*\bdelivery\b|\bfree\s+delivery\s+(?:to|in)\b/i;
const FILLER = /^\s*Questions about this product\?|^\s*Contact us and our team will be happy to help you choose/i;
/** A sentence that talks about delivery or support hours; a dosing sentence ("effect within 30 minutes") never matches. */
const SERVICE = /deliver|support|order|service|consultation|available|questions|contact us|whatsapp/i;

/** Sentence by sentence (inside the HTML, tags untouched): drop what is not true for CMC and the repeated filler. */
export function cleanCopy(html: string): string {
  return html
    .replace(/[^.!?<>]+[.!?]?/g, (s) => (FILLER.test(s) || (UNSUPPORTED.test(s) && SERVICE.test(s)) ? "" : s))
    .replace(/<(p|li|strong|em|h[1-6])\b[^>]*>(?:\s|&nbsp;)*<\/\1>/g, "")
    .replace(/<(p|li)\b[^>]*>(?:\s|&nbsp;)*<\/\1>/g, "")
    .trim();
}
