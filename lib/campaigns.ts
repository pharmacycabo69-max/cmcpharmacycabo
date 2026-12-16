/**
 * Seasonal campaigns: one central list, one active campaign at a time. A campaign shows by itself between its
 * start and end dates (local time in `timezone`) and disappears afterwards, leaving the page exactly as before.
 *
 * previewMode: true → shown only on preview hosts (Vercel previews, localhost) or with ?campaign=preview, never to
 * production visitors. Set previewMode: false only after the owner approves design, discount, products and dates.
 *
 * Rules (owner, Dec 2026): pharmacy only, never medical services (doctor, video, IV, nursing, lab, imaging). Product
 * badges and deal lists only for OTC products, never prescription or controlled medicines. It never changes Stripe, checkout, prices charged,
 * inventory or the manual confirmation: the pharmacist applies a code to the confirmed total. Old/sale prices appear
 * only when `showSalePrice` is true (real prices + written authorization).
 *
 * New season: copy a block below, change the texts, dates, products and colors. See docs/CAMPANAS.md.
 */
export type Season = "christmas" | "new-year" | "valentines" | "spring-break" | "easter" | "summer" | "independence-day" | "thanksgiving" | "black-friday" | "cyber-monday";

export type Campaign = {
  id: string;
  season: Season;
  campaignName: string;
  enabled: boolean;
  previewMode: boolean;
  /** Local date-time in `timezone`, "YYYY-MM-DDTHH:mm". */
  startDate: string;
  endDate: string;
  timezone: "America/Mazatlan";
  headline: string;
  slogan: string;
  description: string;
  /** Short line for the announcement bar. */
  bar: string;
  discountType: "percent" | "amount";
  discountValue: number;
  /** Empty: no code needed (the pharmacist applies the offer to every eligible order). */
  couponCode: string;
  /** What the offer covers, as people read it after "10% OFF": "pharmacy orders", "select OTC products". */
  offer: string;
  /** true: this campaign is how the site presents lib/promo (same offer), so the promo notes for the team stay on. */
  pharmacyPromo?: boolean;
  /** Products that get a badge and appear in /shop?deals= (OTC only, checked by tests). Empty: no badges, no deals list. */
  eligibleProductIds: number[];
  /** Never discounted, whatever the list says. */
  excludedCategories: string[];
  /** Optional photography; when empty the banner uses the vector artwork with product photos. */
  desktopImage?: string;
  mobileImage?: string;
  /** Catalog photos shown in the artwork (OTC). */
  artworkProductIds: number[];
  backgroundColor: string;
  accentColor: string;
  ctaText: string;
  ctaUrl: string;
  termsAndConditions: string[];
  /** Product badges, chosen per product id (default: first label). */
  badgeLabels: string[];
  showSalePrice: boolean;
};

import { PHARMACY_PROMO } from "@/lib/promo";

export const CAMPAIGNS: Campaign[] = [
  {
    id: "holiday-savings-2026",
    season: "christmas",
    campaignName: "Holiday Savings",
    enabled: true,
    // Owner decision, 15 Dec 2026: keep the December 10% pharmacy promotion (lib/promo) and publish it with the
    // Holiday Savings design. No code, no product list: same offer, same end date as lib/promo.
    previewMode: false,
    pharmacyPromo: true,
    startDate: "2026-12-15T00:00",
    endDate: "2026-12-31T23:59",
    timezone: "America/Mazatlan",
    headline: "Holiday Savings Are Here!",
    slogan: "Feel Better. Save More. Enjoy Cabo.",
    description: "Celebrate the holidays with a little extra care.",
    bar: `Holiday Savings · ${PHARMACY_PROMO.pct}% OFF pharmacy orders`,
    discountType: "percent",
    discountValue: PHARMACY_PROMO.pct,
    couponCode: "",
    offer: "pharmacy orders",
    eligibleProductIds: [],
    excludedCategories: ["doctor", "home-doctor", "video", "iv-therapy", "nursing", "lab", "imaging", "medical-services"],
    artworkProductIds: [10303, 5310, 9251],
    backgroundColor: "#0f2b3c",
    accentColor: "#d4b26a",
    ctaText: "Shop Holiday Deals",
    ctaUrl: "/shop",
    termsAndConditions: [
      `${PHARMACY_PROMO.pct}% off pharmacy orders. No code needed: the pharmacist applies it to the total confirmed with you before you pay.`,
      "Not valid on doctor visits, video consultations, IV therapy, nursing, lab tests or imaging.",
      "Cannot be combined with other offers. Delivery fee rules stay the same (free from $99 USD).",
      "Valid until December 31, 2026, Los Cabos time.",
    ],
    badgeLabels: ["Holiday Deal", "Holiday Special", "Save 15%"],
    showSalePrice: false,
  },
];

/** UTC milliseconds of a local "YYYY-MM-DDTHH:mm" in an IANA time zone (no library; DST-safe via Intl). */
export function zonedMs(local: string, timeZone: string): number {
  const [d, t = "00:00"] = local.split("T");
  const [y, m, day] = d.split("-").map(Number);
  const [hh, mm] = t.split(":").map(Number);
  const guess = Date.UTC(y, m - 1, day, hh, mm);
  const parts = new Intl.DateTimeFormat("en-US", { timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(new Date(guess));
  const get = (k: string) => Number(parts.find((p) => p.type === k)?.value);
  const asLocal = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour") % 24, get("minute"));
  return guess - (asLocal - guess);
}

export const ended = (c: Campaign, now: number) => now > zonedMs(c.endDate, c.timezone) + 59_999;
export const inWindow = (c: Campaign, now: number) => now >= zonedMs(c.startDate, c.timezone) && !ended(c, now);
/** Reviewers on a preview host see an upcoming campaign before its start date; nobody sees it after the end. */
const visible = (c: Campaign, now: number, preview: boolean) => (preview ? !ended(c, now) : inWindow(c, now));

/** Hosts where preview campaigns may show: never the production domain. */
export const isPreviewHost = (host: string) => !/(^|\.)cmcpharmacycabo\.com$/.test(host);

/** Server side: Vercel previews and local builds count as preview; the production deployment never does. */
export const serverPreview = () => process.env.VERCEL_ENV !== "production";

/** The campaign to show now, or null. `preview`: preview host or ?campaign=preview. */
export function activeCampaign(now: number, preview: boolean, list: Campaign[] = CAMPAIGNS): Campaign | null {
  return list.find((c) => c.enabled && visible(c, now, preview) && (!c.previewMode || preview)) ?? null;
}

/** ?deals=<id> on /shop: the campaign when it is running (and, in preview mode, only on preview deployments). */
export const dealCampaign = (id?: string, now: number = Date.now(), list: Campaign[] = CAMPAIGNS) =>
  id ? list.find((c) => c.id === id && c.eligibleProductIds.length > 0 && c.enabled && visible(c, now, serverPreview()) && (!c.previewMode || serverPreview())) : undefined;

export const discountLabel = (c: Campaign) => (c.discountType === "percent" ? `${c.discountValue}% OFF` : `$${c.discountValue} OFF`);
export const isEligible = (c: Campaign, id: number) => c.eligibleProductIds.includes(id);
/** "Holiday Deal" / "Holiday Special" / "Save 15%", stable per product. */
export const badgeFor = (c: Campaign, id: number) => c.badgeLabels[c.eligibleProductIds.indexOf(id) % c.badgeLabels.length] ?? c.badgeLabels[0];
/** Last valid day, written for people ("January 6, 2027"). */
export const validUntil = (c: Campaign) => new Date(zonedMs(c.endDate, c.timezone)).toLocaleDateString("en-US", { timeZone: c.timezone, month: "long", day: "numeric", year: "numeric" });
