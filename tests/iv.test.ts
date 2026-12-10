import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { IV_BOOKING_FAQ, IV_DRIPS, IV_FAQ, IV_PRICE_NOTES, getDrip } from "@/lib/ivtherapy";
import { tipCents, validBooking } from "@/lib/pay";
import { SITE } from "@/lib/site";

const src = (p: string) => readFileSync(new URL("../" + p, import.meta.url), "utf8");

test("IV prices are the owner-approved ones (USD, tax included)", () => {
  for (const d of IV_DRIPS) {
    const want = d.id === "nad-performance" ? 279 : d.id === "myers-cocktail-classic" ? 189 : 159;
    assert.equal(d.priceUsd, want, d.id);
  }
  assert.match(IV_PRICE_NOTES.inClinic, /\$129.*\$154.*\$279/);
  assert.match(IV_PRICE_NOTES.groups, /3 or more.*\$139 per person/);
});

test("drips pending medical validation are not sold", () => {
  assert.equal(getDrip("immune-boost"), undefined);
});

test("no unverified durations or unsupported medical claims in visible IV copy", () => {
  const visible = JSON.stringify({ b: IV_DRIPS.map((d) => d.benefits), f: [...IV_BOOKING_FAQ, ...IV_FAQ], n: IV_PRICE_NOTES });
  assert.doesNotMatch(visible, /Session length about|medical director|free 10-minute|free consultation/i);
  for (const f of ["components/IvMenu.tsx", "components/BookingWizard.tsx", "app/iv-therapy/page.tsx"])
    assert.doesNotMatch(src(f), /\.duration\b|medical director/i, f);
});

test("free delivery threshold is $99", () => {
  assert.equal(SITE.freeDeliveryFrom, 99);
  assert.equal(SITE.whatsapp, "https://wa.me/5216242261023");
});

test("tip: 0/10/15/20 % of the catalog price, custom capped at the price, anything else ignored", () => {
  assert.equal(tipCents(15900, "15"), 2385);
  assert.equal(tipCents(15900, "0"), 0);
  assert.equal(tipCents(15900, "33"), 0);
  assert.equal(tipCents(15900, "15", "500"), 15900);
  assert.equal(tipCents(15900, null, "-5"), 0);
  assert.equal(tipCents(15900, null, "abc"), 0);
});

test("booking validation rejects unknown drips and malformed data", () => {
  const ok = { drip: "hydration-boost", date: "2026-12-20", time: "10:00", name: "Test", phone: "+52 624 000 0000", email: "a@b.co", loc: "Hotel", notes: "", tip: "15", tipUsd: "", mod: "mobile" as const, zone: "csl", place: "hotel", nonce: "" };
  assert.equal(validBooking(ok), true);
  assert.equal(validBooking({ ...ok, drip: "immune-boost" }), false);
  assert.equal(validBooking({ ...ok, time: "10:30" }), false);
  assert.equal(validBooking({ ...ok, phone: "12" }), false);
  assert.equal(validBooking({ ...ok, zone: "east-cape" }), false, "mobile needs a served area");
  assert.equal(validBooking({ ...ok, place: "" }), false, "mobile needs hotel/villa/home");
  assert.equal(validBooking({ ...ok, mod: "clinic", zone: "", place: "", loc: "" }), true, "clinic needs no address");
});

test("checkout: amounts from the catalog, Stripe gets no health data", () => {
  const r = src("app/api/iv-therapy/checkout/route.ts");
  assert.match(r, /getDrip\(/);
  assert.match(r, /bookingPriceCents\(b, IV\.payShare\)/);
  assert.match(r, /b\.mod !== "mobile"/, "in-clinic drips are never charged directly");
  const meta = r.match(/metadata: \{([^}]*)\}/g) ?? [];
  assert.ok(meta.length >= 1);
  for (const m of meta) assert.doesNotMatch(m, /name|phone|email|notes|drip|loc/i, m);
  assert.match(r, /description: `Health service booking \$\{folio\}`/);
});

test("browser catalog does not import server modules", () => {
  const m = src("components/IvMenu.tsx");
  assert.match(m, /^"use client";/);
  assert.doesNotMatch(m, /@\/lib\/(products|content|pay|stripe)/);
});
