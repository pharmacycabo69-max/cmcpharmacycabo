import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { STAYS, coverage, matchStay, searchStays, stayById } from "@/lib/stays";
import { deliveryAreas } from "@/lib/content";

const src = (p: string) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const names = (q: string, zone: Parameters<typeof searchStays>[1] = "") => searchStays(q, zone).map((s) => s.name);

test("stays: one list with stable unique ids; every hotel page is in it once; nothing is verified by default", () => {
  const ids = STAYS.map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length, "duplicate id");
  for (const s of STAYS) assert.match(s.id, /^[a-z0-9-]+$/, s.id);
  const pages = STAYS.filter((s) => s.page).map((s) => s.page);
  assert.equal(new Set(pages).size, pages.length);
  for (const p of deliveryAreas()) assert.ok(pages.includes(p.slug), `hotel page ${p.slug} missing from lib/stays.ts`);
  assert.ok(STAYS.every((s) => s.verified === false), "a stay can only be marked verified with the owner's confirmation");
});

test("stays: accents and aliases find the right places, and look-alike names stay distinct", () => {
  const gv = names("Gran Velas");
  assert.ok(gv.includes("Grand Velas Los Cabos") && gv.includes("Grand Velas Boutique Los Cabos"), gv.join(", "));
  assert.ok(names("Villa Valencia").includes("Villa La Valencia Beach Resort"));
  assert.ok(names("zoetry").some((n) => n.startsWith("Zoëtry")), "accent-free search");
  const villas = ["Villa del Arco", "Villa La Estancia", "Villa del Palmar"];
  for (const v of villas) {
    const hit = names(v);
    assert.ok(hit[0].startsWith(v), `${v} first`);
    for (const other of villas.filter((x) => x !== v)) assert.ok(!hit.some((h) => h.startsWith(other)), `${v} must not list ${other}`);
  }
  const fs = STAYS.filter((s) => /four seasons/i.test(s.name));
  assert.equal(fs.length, 2);
  assert.notEqual(fs[0].zone, fs[1].zone, "Four Seasons Cabo del Sol and Costa Palmas are different places");
  assert.deepEqual(names("xyzzy hotel"), []);
});

test("stays: area filter keeps only that area", () => {
  for (const z of ["csl", "corridor", "sjd"] as const) assert.ok(searchStays("", z).every((s) => s.zone === z));
});

test("stays: coverage comes from the area, never from being listed; regional and unknown areas need a check", () => {
  for (const s of STAYS) {
    const want = s.kind !== "regional" && ["csl", "corridor", "sjd"].includes(s.zone) ? "book" : "check";
    for (const svc of ["pharmacy", "doctor", "iv"] as const) assert.equal(coverage(s, svc), want, `${s.id} ${svc}`);
  }
  for (const q of ["La Paz", "Todos Santos", "Cerritos", "Costa Palmas"]) {
    const m = matchStay(q);
    assert.ok(m && m !== "ambiguous", q);
    assert.equal(coverage(m.entry, "iv"), "check", q);
  }
  assert.equal(coverage(null, "pharmacy"), "check");
  assert.equal(coverage({ zone: "", kind: "hotel" }, "doctor"), "check");
});

test("stays: the assistant recognises places from the same list and asks when a name fits several", () => {
  const m = matchStay("I'm at the Riu Palace");
  assert.ok(m === "ambiguous" || (m && /riu/i.test(m.entry.name)));
  assert.equal(matchStay("Gran Velas"), "ambiguous");
  const vv = matchStay("delivery to villa valencia please");
  assert.ok(vv && vv !== "ambiguous" && vv.entry.name === "Villa La Valencia Beach Resort");
  const gb = matchStay("staying at grand velas boutique");
  assert.ok(gb && gb !== "ambiguous" && gb.entry.name === "Grand Velas Boutique Los Cabos");
  assert.equal(stayById("does-not-exist"), undefined);
});

test("stays: finder, bookings and assistant read lib/stays.ts; the finder never loads the catalog", () => {
  const finder = src("components/HotelFinder.tsx");
  assert.match(finder, /from "@\/lib\/stays"/);
  assert.doesNotMatch(finder, /@\/lib\/(catalog|products|content)"/, "the finder must not pull the product catalog");
  assert.match(src("lib/concierge.ts"), /matchStay/);
  assert.match(src("lib/hotels.ts"), /STAYS/);
  assert.match(src("lib/places.ts"), /STAYS/);
  // Delivery check: pending, keeps the destination, never pre-fills a paid booking
  assert.match(finder, /Request delivery check/);
  assert.match(src("lib/stay.ts"), /bookableStay/);
  for (const f of ["components/BookingWizard.tsx", "components/DoctorWizard.tsx"]) assert.match(src(f), /bookableStay/, f);
  // No room, health data or codes in the remembered stay
  const type = src("lib/stay.ts").match(/export type Stay = \{[^}]*\}/)?.[0] ?? "";
  assert.ok(type, "Stay type");
  assert.doesNotMatch(type, /room|notes|phone|email|code/i);
});

test("bookings: three steps (where · when & details · review) and no health details in the commercial form", () => {
  for (const f of ["components/BookingWizard.tsx", "components/DoctorWizard.tsx"]) {
    const s = src(f);
    assert.match(s, /total=\{3\}/, f);
    assert.doesNotMatch(s, /step === 3 &&/, `${f}: step 3 is merged into step 2`);
    assert.doesNotMatch(s, /Allergies|current medication|Anything the doctor should know/, `${f}: no clinical prompts`);
    assert.match(s, /Please don’t write health details here/, f);
  }
});
