import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { actions, findPlace, message, placeMessage, route } from "@/lib/concierge";
import { HOTEL_NAME, HOTEL_ZONE } from "@/lib/hotels";
import { EXTRA_PLACES } from "@/lib/places";
import { PHARMACY_PROMO, promoActive, promoNote } from "@/lib/promo";
import { deliveryAreas, hotelName } from "@/lib/content";

const src = (p: string) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();

test("places: every hotel page has a name and an area; extra places never duplicate a hotel page", () => {
  const pages = deliveryAreas();
  for (const p of pages) {
    assert.equal(HOTEL_NAME[p.slug], hotelName(p.title), p.slug);
    assert.ok(HOTEL_ZONE[p.slug], p.slug);
  }
  const names = new Set(pages.map((p) => fold(hotelName(p.title))));
  const seen = new Set<string>();
  for (const x of EXTRA_PLACES) {
    assert.ok(!names.has(fold(x.name)), `duplicate of a hotel page: ${x.name}`);
    assert.ok(!seen.has(fold(x.name)), `listed twice: ${x.name}`);
    seen.add(fold(x.name));
    assert.equal(x.kind === "regional", x.zone === "", `${x.name}: only regional destinations have no area`);
  }
});

test("concierge: recognises hotels, villa areas and destinations from our own lists", () => {
  const f = (q: string) => route(q).found;
  assert.equal(f("I'm at Nobu")?.slug, "pharmacy-near-nobu-hotel-los-cabos");
  assert.equal(f("hola estoy en el hyatt ziva")?.zone, "sjd");
  assert.equal(f("ME Cabo")?.slug, "pharmacy-near-me-cabo-hotel");
  assert.equal(f("airbnb in el tezal")?.name, "El Tezal");
  assert.equal(f("Todos Santos")?.regional, true);
  assert.equal(route("pueblo bonito").intent, "hotel", "two Pueblo Bonito pages: offer the finder, do not guess");
  assert.equal(findPlace("pueblo bonito"), "ambiguous");
  assert.equal(route("near me").found, null);
});

test("concierge: health questions win over a hotel name", () => {
  assert.equal(route("chest pain at nobu").intent, "emergency");
  assert.equal(route("I have a fever at Nobu").intent, "medical");
  assert.equal(route("I have a fever at Nobu").found, null);
});

test("concierge: regional destinations are never promised a delivery", () => {
  const r = route("can you deliver to La Paz");
  assert.equal(r.found?.regional, true);
  assert.match(placeMessage(r.found!, "en"), /outside our usual delivery area/);
  const a = actions(r.intent, "en", "", r.found, r.service);
  assert.deepEqual(a.map((x) => x.key), ["check", "ask", "edit"], "pharmacy: a pending delivery check, our team, or another place");
  assert.equal(a[0].href, "/request");
  assert.ok(a[1].external && a[1].href.startsWith("https://wa.me/"));
});

test("concierge: a known hotel offers pharmacy, IV and doctor with the stay remembered", () => {
  const r = route("staying at hard rock");
  const keys = actions(r.intent, "en", "", r.found).map((x) => x.key);
  assert.deepEqual(keys.slice(0, 3), ["stay", "stay-iv", "stay-doctor"]);
  assert.match(src("components/Concierge.tsx"), /a\.key\.startsWith\("stay"\) && !found\.regional\) saveStay/);
  assert.match(src("components/Concierge.tsx"), /a\.key === "check"\) saveStay\(\{[^}]*status: "check"/);
});

test("promo: 10% pharmacy only, ends Dec 31 2026 (Los Cabos time)", () => {
  assert.equal(PHARMACY_PROMO.pct, 10);
  assert.ok(promoActive(Date.parse("2026-12-31T23:00:00-07:00")));
  assert.ok(!promoActive(Date.parse("2027-01-01T00:00:01-07:00")));
  assert.equal(promoNote(Date.parse("2027-01-02T00:00:00Z")), "");
  assert.match(message("promo", "es"), /envío gratis|Envío gratis/i);
  // Online charges (Stripe) never read the promotion
  for (const f of ["lib/pay.ts", "app/api/book/request/route.ts", "app/api/iv-therapy/checkout/route.ts"]) {
    assert.doesNotMatch(src(f), /promo/i, f);
  }
});

test("pharmacy delivery: ranking title, H1 and URL unchanged; no keyword lists", () => {
  const p = src("app/pharmacy-delivery-cabo-san-lucas/page.tsx");
  assert.match(p, /const PATH = "\/pharmacy-delivery-cabo-san-lucas";/);
  assert.match(p, /const TITLE = "Pharmacy Delivery in Cabo San Lucas \| Hotels & Villas \| CMC";/);
  assert.match(p, />Pharmacy delivery to hotels and villas in Cabo San Lucas<\/h1>/);
  assert.doesNotMatch(p, /keywords:/);
  assert.equal((p.match(/<h1/g) ?? []).length, 1);
});
