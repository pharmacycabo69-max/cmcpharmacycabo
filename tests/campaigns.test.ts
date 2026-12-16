import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { CAMPAIGNS, activeCampaign, badgeFor, dealCampaign, isPreviewHost, zonedMs, type Campaign } from "@/lib/campaigns";
import { PHARMACY_PROMO } from "@/lib/promo";
import { hasPrice, isControlled, isRx, products } from "@/lib/products";
import { cleanParams } from "@/lib/track";

const src = (p: string) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const holiday = CAMPAIGNS.find((c) => c.id === "holiday-savings-2026")!;
const at = (iso: string) => Date.parse(iso);

test("campaign config: every field set, America/Mazatlan, holiday texts as briefed", () => {
  const keys: (keyof Campaign)[] = ["campaignName", "enabled", "previewMode", "startDate", "endDate", "timezone", "headline", "slogan", "description", "discountType", "discountValue", "offer", "eligibleProductIds", "excludedCategories", "backgroundColor", "accentColor", "ctaText", "ctaUrl", "termsAndConditions"];
  for (const c of CAMPAIGNS) for (const k of keys) assert.ok(c[k] !== undefined && c[k] !== "", `${c.id}.${k}`);
  assert.equal(holiday.timezone, "America/Mazatlan");
  assert.equal(holiday.headline, "Holiday Savings Are Here!");
  assert.equal(holiday.slogan, "Feel Better. Save More. Enjoy Cabo.");
  assert.equal(holiday.ctaText, "Shop Holiday Deals");
  // Owner, 15 Dec 2026: keep the December 10% (lib/promo), published with the Holiday Savings design
  assert.equal(holiday.previewMode, false);
  assert.equal(holiday.pharmacyPromo, true);
  assert.equal(holiday.discountValue, PHARMACY_PROMO.pct);
  assert.equal(holiday.couponCode, "", "no code: the pharmacist applies it");
  assert.ok(Math.abs(zonedMs(holiday.endDate, holiday.timezone) + 59_000 - Date.parse(PHARMACY_PROMO.until)) < 1000, "ends with the promotion");
  assert.equal(holiday.showSalePrice, false, "no old/sale prices without authorization");
});

test("campaign products: OTC only, priced, never prescription or controlled", () => {
  for (const c of CAMPAIGNS) {
    for (const id of [...c.eligibleProductIds, ...c.artworkProductIds]) {
      const p = products.find((x) => x.id === id);
      assert.ok(p, `${c.id}: product ${id} exists`);
      assert.ok(!isRx(p!) && !isControlled(p!), `${c.id}: ${p!.name} must be OTC`);
      assert.ok(hasPrice(p!), `${c.id}: ${p!.name} has a real price`);
    }
    for (const k of ["doctor", "video", "iv-therapy", "nursing", "lab", "imaging"]) assert.ok(c.excludedCategories.includes(k), `${c.id} excludes ${k}`);
    assert.match(c.termsAndConditions.join(" "), /Not valid on doctor visits, video consultations, IV therapy, nursing, lab tests or imaging/);
  }
  const otc = { ...holiday, eligibleProductIds: [5032, 10303] };
  assert.equal(badgeFor(otc, 5032), "Holiday Deal");
  assert.equal(holiday.eligibleProductIds.length, 0, "whole-pharmacy offer: no badges, no deals list");
});

test("campaign dates: Los Cabos time, on and off by themselves", () => {
  assert.equal(new Date(zonedMs("2026-12-15T00:00", "America/Mazatlan")).toISOString(), "2026-12-15T07:00:00.000Z");
  const draft = { ...holiday, previewMode: true };
  assert.equal(activeCampaign(at("2026-12-14T23:59:00-07:00"), false), null, "visitors: not before the start");
  assert.equal(activeCampaign(at("2026-12-14T10:00:00-07:00"), true, [draft])?.id, holiday.id, "reviewers on a preview host see it ahead of the start");
  assert.equal(activeCampaign(at("2026-12-20T12:00:00-07:00"), true, [draft])?.id, holiday.id, "during, preview");
  assert.equal(activeCampaign(at("2026-12-20T12:00:00-07:00"), false, [draft]), null, "previewMode: never for production visitors");
  assert.equal(activeCampaign(at("2026-12-15T00:00:00-07:00"), false)?.id, holiday.id, "published: everyone from Dec 15");
  assert.equal(activeCampaign(at("2026-12-31T23:59:30-07:00"), false)?.id, holiday.id, "last minute included");
  assert.equal(activeCampaign(at("2027-01-01T00:00:01-07:00"), false), null, "off after Dec 31");
  const live = { ...holiday, previewMode: false };
  assert.equal(activeCampaign(at("2026-12-20T12:00:00-07:00"), false, [live])?.id, holiday.id, "approved campaigns show to everyone");
  assert.equal(activeCampaign(at("2026-12-20T12:00:00-07:00"), true, [{ ...holiday, enabled: false }]), null, "disabled");
});

test("preview hosts: production domain never, Vercel previews and localhost yes", () => {
  assert.equal(isPreviewHost("www.cmcpharmacycabo.com"), false);
  assert.equal(isPreviewHost("cmcpharmacycabo.com"), false);
  assert.equal(isPreviewHost("cmcpharmacycabo-git-feat-holiday-savings-campaign-cabo-pharmacy.vercel.app"), true);
  assert.equal(isPreviewHost("localhost"), true);
  const env = process.env.VERCEL_ENV;
  process.env.VERCEL_ENV = "production";
  const deals = [{ ...holiday, previewMode: true, eligibleProductIds: [5032] }];
  assert.equal(dealCampaign(holiday.id, at("2026-12-20T12:00:00-07:00"), deals), undefined, "/shop?deals= lists nothing on production while in preview");
  assert.equal(dealCampaign(holiday.id, at("2026-12-20T12:00:00-07:00")), undefined, "no product list: no deals view");
  process.env.VERCEL_ENV = "preview";
  assert.equal(dealCampaign(holiday.id, at("2026-12-20T12:00:00-07:00"), deals)?.id, holiday.id);
  if (env === undefined) delete process.env.VERCEL_ENV; else process.env.VERCEL_ENV = env;
});

test("campaign never touches payments, bookings or medical prices", () => {
  const files = ["lib/pay.ts", "lib/team.ts", "lib/ivtherapy.ts", "app/api/book/request/route.ts", "app/api/iv-therapy/checkout/route.ts", "app/api/stripe-webhook/route.ts",
    ...readdirSync(new URL("../app/api/pay/checkout", import.meta.url)).filter((f) => f.endsWith(".ts")).map((f) => `app/api/pay/checkout/${f}`)];
  for (const f of files) assert.doesNotMatch(src(f), /campaign|CABO15|coupon/i, f);
});

test("campaign analytics: campaign id and placement only, nothing about products or people", () => {
  assert.deepEqual(cleanParams({ campaign: "holiday-savings-2026", placement: "home" }), { campaign: "holiday-savings-2026", placement: "home" });
  assert.deepEqual(cleanParams({ campaign: "Holiday Savings!", placement: "hotel-nobu", item: "Ibuprofen 400" }), {});
  const t = src("lib/track.ts");
  for (const e of ["seasonal_banner_view", "seasonal_banner_click", "coupon_copy", "holiday_deal_click", "seasonal_campaign_conversion"]) assert.ok(t.includes(`"${e}"`), e);
});

test("campaign SEO: banner uses h2, deals view is noindex, nothing seasonal in server HTML", () => {
  assert.doesNotMatch(src("components/campaign/SeasonalBanner.tsx"), /<h1/);
  assert.match(src("app/shop/page.tsx"), /sp\.q \|\| sp\.sort \|\| sp\.deals \? \{ index: false/);
  assert.match(src("lib/use-campaign.ts"), /useSyncExternalStore\(noop, snapshot, \(\) => null\)/);
});
