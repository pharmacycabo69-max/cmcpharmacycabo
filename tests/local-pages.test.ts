import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const src = (p: string) => readFileSync(new URL("../" + p, import.meta.url), "utf8");

test("no 'every hotel' delivery promise on commercial pages", () => {
  for (const f of ["app/delivery-areas/page.tsx", "app/page.tsx", "app/faq/page.tsx", "app/locations/page.tsx", "app/[slug]/page.tsx", "components/HotelFinder.tsx"])
    assert.doesNotMatch(src(f), /every hotel/i, f);
});

test("coverage headings and booking text on the three service pages", () => {
  assert.match(src("app/delivery-areas/page.tsx"), /Pharmacy delivery to hotels in Cabo San Lucas and San José del Cabo<\/h1>/);
  assert.match(src("app/delivery-areas/page.tsx"), /lobby, at the front desk or at the property entrance/);
  assert.match(src("app/iv-therapy/page.tsx"), />Mobile IV therapy in Cabo San Lucas and San José del Cabo<\/h2>/);
  assert.match(src("app/iv-therapy/page.tsx"), /location pin and gate instructions/);
  assert.match(src("app/hotel-doctor-cabo/page.tsx"), />Doctor house calls in Cabo San Lucas and San José del Cabo<\/h2>/);
  // The main button says what it does: the online booking form here (WhatsApp stays for questions)
  assert.match(src("app/hotel-doctor-cabo/page.tsx"), /label="Book a hotel or home visit"/);
  assert.match(src("app/hotel-doctor-cabo/page.tsx"), />Help on WhatsApp</);
});

test("delivery hours and free-delivery threshold stay 8 am–11:30 pm and $99", async () => {
  const { SITE } = await import("@/lib/site");
  assert.equal(SITE.freeDeliveryFrom, 99);
  for (const f of ["app/delivery-areas/page.tsx", "app/pharmacy-delivery-san-jose-del-cabo-2/page.tsx", "app/pharmacy-delivery-to-your-resort-cabo/page.tsx"]) {
    assert.match(src(f), /8(:00)? am (to|–) 11:30 pm/, f);
    assert.doesNotMatch(src(f), /24\/7|24 hours|after midnight|\$59 (or more|minimum)/i, f);
  }
});

test("San José and guide pages: no store, affiliation, review or arrival-time claims; linked to their service", () => {
  const pages = {
    "app/pharmacy-delivery-san-jose-del-cabo-2/page.tsx": "/shop",
    "app/pharmacy-delivery-to-your-resort-cabo/page.tsx": "/delivery-areas",
    "app/how-to-book-a-doctor-at-your-hotel-san-jose-del-cabo/page.tsx": "/hotel-doctor-cabo",
  };
  for (const [f, service] of Object.entries(pages)) {
    const s = src(f);
    assert.ok(s.includes(`"${service}`) || s.includes(`href="${service}`), `${f} links ${service}`);
    assert.doesNotMatch(s, /\b\d+\s*(?:[–-]\s*\d+\s*)?minutes\b|our (store|branch|clinic) in San Jos|partner hotel|official pharmacy of|reviews?\b|★/i, f);
  }
  assert.match(src("app/pharmacy-delivery-san-jose-del-cabo-2/page.tsx"), /don't have a store in San José del Cabo/);
});

test("the San José page replaces the imported copy and every new page is in the sitemap", async () => {
  const { allPages } = await import("@/lib/content");
  assert.equal(allPages().some((p) => p.slug === "pharmacy-delivery-san-jose-del-cabo-2"), false);
  const sm = src("app/sitemap.ts");
  for (const p of ["/pharmacy-delivery-san-jose-del-cabo-2", "/pharmacy-delivery-to-your-resort-cabo", "/how-to-book-a-doctor-at-your-hotel-san-jose-del-cabo"]) assert.ok(sm.includes(`u("${p}")`), p);
});
