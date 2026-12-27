import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { IV_GROUP, IV_PRICE_NOTES } from "@/lib/ivtherapy";
import { bookingPriceCents, validBooking } from "@/lib/pay";
import { RMC_STORES, storeFromUrl } from "@/lib/rmc";
import { classifySource, cleanSource } from "@/lib/source";

const src = (p: string) => readFileSync(new URL("../" + p, import.meta.url), "utf8");

test("IV page: agreed title, H1 and main button", () => {
  const s = src("app/iv-therapy/page.tsx");
  // Brief 12 Dec 2026 (intent map): title and H1 for /iv-therapy
  assert.ok(s.includes("IV Therapy in Cabo San Lucas | Hotel & Villa Visits | CMC"));
  assert.ok(s.includes(">IV therapy in Cabo</h1>"));
  assert.ok(s.includes(">Choose your IV</a>"));
  assert.doesNotMatch(s, /pharmaceutical-grade|Cabo-trusted/i, "unverified claims stay out");
});

test("IV guides: linked from the IV page, in the sitemap, prices from the catalog, no unsupported claims", () => {
  const iv = src("app/iv-therapy/page.tsx");
  const sm = src("app/sitemap.ts");
  for (const p of ["iv-therapy-at-your-resort-cabo", "mobile-iv-therapy-cost-los-cabos", "group-iv-therapy-villa-cabo"]) {
    const s = src(`app/${p}/page.tsx`);
    assert.ok(iv.includes(`/${p}`) && sm.includes(`/${p}`), p);
    assert.match(s, /\/iv-therapy#(book|drips|group-iv)/, p);
    assert.doesNotMatch(s, /hangover|\bcure|\bminutes\b|Hilton|Marriott|Pueblo Bonito/i, p);
    assert.doesNotMatch(s, /\$(119|129|139|154|159|189|279)\b/, p);
  }
});

test("five RMC stores: exact store pages, shown on the delivery page and the home page", () => {
  const want = ["ocean", "celeste", "plaza-gali", "plaza-embarcadero", "mercado-marina"].map((s) => `https://www.rmcpharmacy.com/locations/${s}`);
  assert.deepEqual(RMC_STORES.map((s) => s.url), want);
  assert.equal(storeFromUrl("https://www.rmcpharmacy.com/locations/celeste"), "celeste");
  assert.equal(storeFromUrl("https://www.rmcpharmacy.com/"), "");
  assert.ok(src("app/delivery-areas/page.tsx").includes("<RmcStores />"));
  assert.ok(src("app/page.tsx").includes("<RmcStoreLinks />"));
});

test("pharmacy request: accepts a typed list and never charges", () => {
  assert.ok(src("app/delivery-areas/page.tsx").includes(">Request pharmacy delivery</Link>"));
  const api = src("app/api/pharmacy/request/route.ts");
  assert.ok(api.includes("!items.length && !list.length"));
  assert.ok(!api.includes("getStripe"));
});

test("a paid booking is counted with its real service, after the payment is verified", () => {
  const s = src("components/PaidSummary.tsx");
  assert.ok(s.includes("{ours && <TrackOnLoad"));
  assert.ok(s.includes("service: m.service"));
});

test("people: two pay online at the list price each; groups and in-clinic pairs do not", () => {
  const b = { drip: "hydration-boost", date: "2026-12-20", time: "10:00", name: "Test", phone: "+52 624 000 0000", email: "a@b.co", loc: "Hotel", notes: "", tip: "0", tipUsd: "", mod: "mobile" as const, zone: "sjd", place: "villa", nonce: "" };
  assert.equal(bookingPriceCents({ ...b, people: 2 }), 31800);
  assert.equal(bookingPriceCents(b), 15900, "no people field = one person");
  assert.equal(validBooking({ ...b, people: 1 }), true);
  assert.equal(validBooking({ ...b, people: 2 }), true);
  for (const people of [3, 0, 1.5, NaN]) assert.equal(validBooking({ ...b, people }), false, String(people));
  assert.equal(validBooking({ ...b, mod: "clinic", people: 2 }), false);
  assert.ok(IV_PRICE_NOTES.groups.includes(`${IV_GROUP.min} or more: $` + IV_GROUP.perPerson), "menu and calculator show the same group rate");
});

test("visit channel: only a known label, never the search words or a click id", () => {
  const h = "www.cmcpharmacycabo.com";
  assert.equal(classifySource("", "https://www.google.com/", h), "organic/google");
  assert.equal(classifySource("", "https://www.google.com.mx/search?q=private", h), "organic/google");
  assert.equal(classifySource("?gclid=abc", "https://www.google.com/", h), "ads/google");
  assert.equal(classifySource("", "https://chatgpt.com/", h), "ai/chatgpt");
  assert.equal(classifySource("", "", h), "direct");
  assert.equal(classifySource("", `https://${h}/shop`, h), "direct");
  assert.equal(cleanSource("organic/google"), "organic/google");
  for (const bad of ["other", "organic/google?q=x", "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaa", 5]) assert.equal(cleanSource(bad), "");
});
